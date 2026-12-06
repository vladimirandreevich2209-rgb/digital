<?php
declare(strict_types=1);

/**
 * Защищённый обработчик заявок для рынка РФ (PHP 8.1+, без внешних зависимостей)
 * Соответствие 152-ФЗ:
 * - Проверка HTTP_ORIGIN
 * - Honeypot (website)
 * - Rate Limit по солёному SHA-256 хэшу IP (без хранения сырых IP-адресов)
 * - Атомарный счётчик и CSV-лог с UTF-8 BOM в защищённой директории
 * - Полные данные на российскую почту, строго обезличенное уведомление в Telegram
 */

header('Content-Type: application/json; charset=UTF-8');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: strict-origin-when-cross-origin');

// ============================================================================
// КОНФИГУРАЦИЯ (ЗАПОЛНИТЕ ПОД ПРОДАКШН)
// ============================================================================
$config = [
    // Оставьте пустым [] для отключения проверки Origin или укажите разрешённые домены
    'allowed_origins' => [
        // 'https://ipulse-dv.ru',
        // 'https://www.ipulse-dv.ru',
    ],
    // Секретная соль для хэширования IP (обязательно смените на случайную строку 32+ символа)
    'rate_limit_salt' => 'CHANGE_ME_TO_RANDOM_64_HEX_SALT_PRIMORYE_2026',
    'rate_limit_max' => 3,
    'rate_limit_window_sec' => 600, // 10 минут

    // Директория хранения вне public_html (по умолчанию — защищённая папка рядом со скриптом)
    'storage_dir' => __DIR__ . '/private_leads',

    // Российская почта администратора (Яндекс 360 / Mail.ru для бизнеса / Timeweb / Beget)
    'admin_email' => 'hello@ipulse-dv.ru',
    'mail_from' => 'noreply@ipulse-dv.ru',
    'site_name' => 'ПУЛЬС · ООО «iPulse» (Приморский край)',

    // Telegram-бот (отправляются ТОЛЬКО обезличенные данные без ПДн!)
    'tg_bot_token' => '', // Например: '123456:ABC-DEF...'
    'tg_chat_id' => '',   // Например: '-1001234567890'

    // Опциональная серверная проверка Яндекс SmartCaptcha
    'smartcaptcha_server_key' => '',
];

// ============================================================================
// ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ
// ============================================================================
function respondJson(int $statusCode, array $payload): never
{
    http_response_code($statusCode);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function sanitizeText(mixed $value, int $maxLength): string
{
    if (!is_string($value)) {
        return '';
    }
    $clean = strip_tags($value);
    $clean = preg_replace('/[\x00-\x1F\x7F]/u', ' ', $clean) ?? '';
    $clean = trim($clean);
    if (mb_strlen($clean, 'UTF-8') > $maxLength) {
        $clean = mb_substr($clean, 0, $maxLength, 'UTF-8');
    }
    return $clean;
}

function sanitizeHeaderValue(string $value): string
{
    return str_replace(["\r", "\n", "%0a", "%0d"], '', $value);
}

function escapeCsvFormula(string $cell): string
{
    if ($cell !== '' && preg_match('/^[=+\-@]/', $cell) === 1) {
        return "'" . $cell;
    }
    return $cell;
}

function isTruthy(mixed $value): bool
{
    if (is_bool($value)) {
        return $value;
    }
    if (is_int($value)) {
        return $value === 1;
    }
    if (is_string($value)) {
        return in_array(mb_strtolower(trim($value), 'UTF-8'), ['1', 'true', 'on', 'yes'], true);
    }
    return false;
}

function ensureProtectedStorage(string $dir): void
{
    if (!is_dir($dir) && !mkdir($dir, 0750, true) && !is_dir($dir)) {
        respondJson(500, ['ok' => false, 'error' => 'Ошибка инициализации защищённого хранилища.']);
    }

    $htaccessPath = $dir . '/.htaccess';
    if (!file_exists($htaccessPath)) {
        $rules = "<IfModule mod_authz_core.c>\n    Require all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\n    Order allow,deny\n    Deny from all\n</IfModule>\n";
        @file_put_contents($htaccessPath, $rules, LOCK_EX);
    }

    $indexGuard = $dir . '/index.html';
    if (!file_exists($indexGuard)) {
        @file_put_contents($indexGuard, '', LOCK_EX);
    }
}

function verifySmartCaptcha(string $serverKey, string $token, string $clientIp): bool
{
    if ($serverKey === '') {
        return true;
    }
    if ($token === '' || !function_exists('curl_init')) {
        return false;
    }

    $ch = curl_init('https://smartcaptcha.yandexcloud.net/validate');
    if ($ch === false) {
        return false;
    }

    $query = http_build_query([
        'secret' => $serverKey,
        'token' => $token,
        'ip' => $clientIp,
    ]);

    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => $query,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 4,
        CURLOPT_SSL_VERIFYPEER => true,
    ]);

    $response = curl_exec($ch);
    $httpCode = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    if ($httpCode !== 200 || !is_string($response)) {
        return false;
    }

    $decoded = json_decode($response, true);
    return is_array($decoded) && (($decoded['status'] ?? '') === 'ok');
}

function sendAnonymizedTelegramPing(string $token, string $chatId, int $leadId, string $timestamp, array $tasks): void
{
    if ($token === '' || $chatId === '' || !function_exists('curl_init')) {
        return;
    }

    // СТРОГО ОБЕЗЛИЧЕНО: без имени, компании, телефона, комментария и IP (152-ФЗ)
    $tasksText = count($tasks) > 0 ? implode(', ', $tasks) : 'Не указаны';
    $message = "Новая заявка #{$leadId}\nВремя (UTC+10): {$timestamp}\nЗадачи: {$tasksText}\nПодробности отправлены на почту администратора.";

    $ch = curl_init("https://api.telegram.org/bot{$token}/sendMessage");
    if ($ch === false) {
        return;
    }

    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => http_build_query([
            'chat_id' => $chatId,
            'text' => $message,
            'disable_web_page_preview' => 'true',
        ]),
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 4,
        CURLOPT_SSL_VERIFYPEER => true,
    ]);

    @curl_exec($ch);
    curl_close($ch);
}

// ============================================================================
// 1. МЕТОД И ПРОВЕРКА ORIGIN
// ============================================================================
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    respondJson(405, ['ok' => false, 'error' => 'Метод не поддерживается. Используйте POST.']);
}

if (!empty($config['allowed_origins'])) {
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if ($origin === '' || !in_array($origin, $config['allowed_origins'], true)) {
        respondJson(403, ['ok' => false, 'error' => 'Источник запроса не разрешён.']);
    }
}

// Читаем JSON или FormData
$contentType = $_SERVER['CONTENT_TYPE'] ?? '';
$input = [];

if (stripos($contentType, 'application/json') !== false) {
    $rawBody = file_get_contents('php://input');
    $decoded = is_string($rawBody) ? json_decode($rawBody, true) : null;
    if (!is_array($decoded)) {
        respondJson(400, ['ok' => false, 'error' => 'Некорректный формат JSON.']);
    }
    $input = $decoded;
} else {
    $input = $_POST;
}

// ============================================================================
// 2. HONEYPOT-ЛОВУШКА
// ============================================================================
$honeypot = isset($input['website']) && is_string($input['website']) ? trim($input['website']) : '';
if ($honeypot !== '') {
    // Тихий фейковый успех для спам-ботов
    respondJson(200, ['ok' => true, 'id' => 1000]);
}

// ============================================================================
// 3. ЗАЩИЩЁННОЕ ХРАНИЛИЩЕ И RATE LIMIT ПО SHA-256 ХЭШУ IP С СОЛЬЮ
// ============================================================================
ensureProtectedStorage($config['storage_dir']);

$rawIp = (string) ($_SERVER['REMOTE_ADDR'] ?? '0.0.0.0');
$ipHash = hash_hmac('sha256', $rawIp, $config['rate_limit_salt']);
$rateFile = $config['storage_dir'] . '/rate_limits.json';

$now = time();
$windowSec = (int) $config['rate_limit_window_sec'];
$maxRequests = (int) $config['rate_limit_max'];

$rateFp = @fopen($rateFile, 'c+');
if ($rateFp !== false && flock($rateFp, LOCK_EX)) {
    $rawRate = stream_get_contents($rateFp);
    $rateData = is_string($rawRate) && $rawRate !== '' ? json_decode($rawRate, true) : [];
    if (!is_array($rateData)) {
        $rateData = [];
    }

    // Очистка устаревших записей
    foreach ($rateData as $hashKey => $timestamps) {
        if (!is_array($timestamps)) {
            unset($rateData[$hashKey]);
            continue;
        }
        $filtered = array_values(array_filter(
            $timestamps,
            static fn ($ts): bool => is_int($ts) && ($now - $ts) < $windowSec
        ));
        if (count($filtered) === 0) {
            unset($rateData[$hashKey]);
        } else {
            $rateData[$hashKey] = $filtered;
        }
    }

    $currentTimestamps = $rateData[$ipHash] ?? [];
    if (count($currentTimestamps) >= $maxRequests) {
        flock($rateFp, LOCK_UN);
        fclose($rateFp);
        respondJson(429, [
            'ok' => false,
            'error' => 'Превышен лимит заявок. Повторите попытку через 10 минут.',
        ]);
    }

    $currentTimestamps[] = $now;
    $rateData[$ipHash] = $currentTimestamps;

    ftruncate($rateFp, 0);
    rewind($rateFp);
    fwrite($rateFp, json_encode($rateData, JSON_UNESCAPED_UNICODE));
    fflush($rateFp);
    flock($rateFp, LOCK_UN);
    fclose($rateFp);
}

// ============================================================================
// 4. ВАЛИДАЦИЯ ПОЛЕЙ, СОГЛАСИЯ 152-ФЗ И SMARTCAPTCHA
// ============================================================================
$consentPd = isTruthy($input['consent_pd'] ?? false);
$consentAds = isTruthy($input['consent_ads'] ?? false);

if (!$consentPd) {
    respondJson(400, [
        'ok' => false,
        'error' => 'Обязательно согласие на обработку персональных данных (152-ФЗ).',
    ]);
}

$name = sanitizeText($input['name'] ?? '', 120);
$company = sanitizeText($input['company'] ?? '', 160);
$contact = sanitizeText($input['contact'] ?? '', 120);
$message = sanitizeText($input['message'] ?? '', 2000);

if (mb_strlen($name, 'UTF-8') < 2) {
    respondJson(400, ['ok' => false, 'error' => 'Укажите корректное имя (от 2 символов).']);
}

if (mb_strlen($contact, 'UTF-8') < 5) {
    respondJson(400, ['ok' => false, 'error' => 'Укажите корректный телефон или Telegram.']);
}

$rawTasks = $input['tasks'] ?? [];
$tasks = [];
if (is_array($rawTasks)) {
    foreach ($rawTasks as $taskItem) {
        $cleanTask = sanitizeText($taskItem, 80);
        if ($cleanTask !== '') {
            $tasks[] = $cleanTask;
        }
    }
}

$captchaToken = sanitizeText($input['smart-token'] ?? ($input['captcha_token'] ?? ''), 1024);
if (!verifySmartCaptcha($config['smartcaptcha_server_key'], $captchaToken, $rawIp)) {
    respondJson(400, ['ok' => false, 'error' => 'Не пройдена проверка капчи. Попробуйте ещё раз.']);
}

// ============================================================================
// 5. АТОМАРНЫЙ СЧЁТЧИК ID И ЗАПИСЬ В LEADS.CSV (UTF-8 BOM)
// ============================================================================
$counterFile = $config['storage_dir'] . '/counter.txt';
$leadId = 1001;

$counterFp = @fopen($counterFile, 'c+');
if ($counterFp !== false && flock($counterFp, LOCK_EX)) {
    $currentVal = trim((string) stream_get_contents($counterFp));
    $leadId = $currentVal !== '' ? ((int) $currentVal + 1) : 1001;
    ftruncate($counterFp, 0);
    rewind($counterFp);
    fwrite($counterFp, (string) $leadId);
    fflush($counterFp);
    flock($counterFp, LOCK_UN);
    fclose($counterFp);
}

$tz = new DateTimeZone('Asia/Vladivostok');
$timestamp = (new DateTimeImmutable('now', $tz))->format('Y-m-d H:i:s');

$csvPath = $config['storage_dir'] . '/leads.csv';
$isNewCsv = !file_exists($csvPath) || filesize($csvPath) === 0;

$csvFp = @fopen($csvPath, 'ab');
if ($csvFp === false) {
    respondJson(500, ['ok' => false, 'error' => 'Не удалось сохранить заявку на сервере.']);
}

if (flock($csvFp, LOCK_EX)) {
    if ($isNewCsv) {
        // UTF-8 BOM для корректного открытия кириллицы в Microsoft Excel
        fwrite($csvFp, "\xEF\xBB\xBF");
        fputcsv($csvFp, [
            'ID',
            'Дата (Владивосток)',
            'Имя',
            'Компания',
            'Контакт',
            'Задачи',
            'Комментарий',
            'Согласие ПДн (152-ФЗ)',
            'Согласие реклама',
        ], ';');
    }

    fputcsv($csvFp, [
        (string) $leadId,
        $timestamp,
        escapeCsvFormula($name),
        escapeCsvFormula($company),
        escapeCsvFormula($contact),
        escapeCsvFormula(implode(', ', $tasks)),
        escapeCsvFormula($message),
        $consentPd ? 'Да' : 'Нет',
        $consentAds ? 'Да' : 'Нет',
    ], ';');

    fflush($csvFp);
    flock($csvFp, LOCK_UN);
}
fclose($csvFp);

// ============================================================================
// 6. ОТПРАВКА ПОЛНОЙ ЗАЯВКИ НА ПОЧТУ РФ И ОБЕЗЛИЧЕННОГО ПИНГА В TELEGRAM
// ============================================================================
$subjectText = "Новая заявка #{$leadId} — {$config['site_name']}";
$encodedSubject = '=?UTF-8?B?' . base64_encode(sanitizeHeaderValue($subjectText)) . '?=';
$safeFrom = sanitizeHeaderValue($config['mail_from']);

$emailBody = implode("\r\n", [
    "Заявка #{$leadId}",
    "Дата (Владивосток, UTC+10): {$timestamp}",
    "Имя: {$name}",
    "Компания: " . ($company !== '' ? $company : 'Не указана'),
    "Контакт: {$contact}",
    "Выбранные задачи: " . (count($tasks) > 0 ? implode(', ', $tasks) : 'Не выбраны'),
    "Комментарий: " . ($message !== '' ? $message : 'Без комментария'),
    "Согласие на обработку ПДн (152-ФЗ): Да",
    "Согласие на рекламную рассылку: " . ($consentAds ? 'Да' : 'Нет'),
]);

$headers = implode("\r\n", [
    "From: {$safeFrom}",
    "Reply-To: {$safeFrom}",
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 8bit',
]);

@mail($config['admin_email'], $encodedSubject, $emailBody, $headers);

sendAnonymizedTelegramPing(
    $config['tg_bot_token'],
    $config['tg_chat_id'],
    $leadId,
    $timestamp,
    $tasks
);

respondJson(200, [
    'ok' => true,
    'id' => $leadId,
]);
