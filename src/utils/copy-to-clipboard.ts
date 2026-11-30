/**
 * Copies text to the clipboard.
 *
 * `navigator.clipboard` only exists in a secure context (HTTPS, localhost or
 * 127.0.0.1). Over plain HTTP on a custom local domain it is undefined, so fall
 * back to the legacy execCommand approach. Returns true on success so callers
 * can avoid showing "Copied!" when the copy did not actually happen.
 */
export default (data: string): boolean => {
  if (navigator.clipboard?.writeText) {
    navigator.clipboard
      .writeText(data)
      .catch(() => {});
    return true;
  }

  // Legacy fallback for insecure contexts.
  try {
    const ta = document.createElement('textarea');
    ta.value = data;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-9999px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, data.length);
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
};
