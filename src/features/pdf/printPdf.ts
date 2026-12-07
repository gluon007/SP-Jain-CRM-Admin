/** Opens the browser print / Save-as-PDF dialog without crashing in headless test runners. */
export function triggerPdfPrint(): void {
  if (typeof window !== 'undefined' && typeof window.print === 'function') {
    try {
      window.print();
    } catch {
      // Ignore print failures in headless/test environments
    }
  }
}
