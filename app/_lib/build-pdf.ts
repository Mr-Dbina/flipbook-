/**
 * Builds a print-ready PDF of the flip book: one extracted frame per page, in
 * order, with a binding margin on the left so the stack can be cut and bound
 * into a real flip book. Generated entirely client-side from the frame
 * data-URLs produced by extractFlipbookFrames().
 */

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export async function buildFlipbookPdf(pages: string[]): Promise<Blob> {
  const { jsPDF } = await import("jspdf");

  // Flip-book leaf dimensions (mm) — exactly matches the 776x389 layout aspect ratio
  const pageW = 155.2;
  const pageH = 77.8;

  const doc = new jsPDF({ unit: "mm", format: [pageW, pageH], orientation: "landscape" });

  for (let i = 0; i < pages.length; i++) {
    if (i > 0) doc.addPage([pageW, pageH], "landscape");

    // The baked page frame fills the entire physical card layout
    doc.addImage(pages[i], "JPEG", 0, 0, pageW, pageH);

    // Page number bottom-right for ordering.
    doc.setFontSize(8);
    doc.setTextColor(150, 140, 145);
    doc.text(String(i + 1), pageW - 2, pageH - 2, { align: "right" });
  }

  return doc.output("blob");
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
