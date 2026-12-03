export async function downloadVerifiedPdf(
  href: string,
  filename: string
): Promise<'ok' | 'error'> {
  try {
    const response = await fetch(href, {
      credentials: 'include',
      cache: 'no-store',
    });
    if (!response.ok) {
      return 'error';
    }

    const buffer = await response.arrayBuffer();
    const header = new Uint8Array(buffer, 0, Math.min(4, buffer.byteLength));
    const isPdfMagic =
      header.length === 4 &&
      header[0] === 0x25 &&
      header[1] === 0x50 &&
      header[2] === 0x44 &&
      header[3] === 0x46;

    if (!isPdfMagic) {
      return 'error';
    }

    const blob = new Blob([buffer], { type: 'application/pdf' });
    const blobUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = filename;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
    return 'ok';
  } catch {
    return 'error';
  }
}
