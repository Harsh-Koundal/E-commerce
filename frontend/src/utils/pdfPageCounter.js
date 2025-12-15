import { PDFDocument } from "pdf-lib";

export async function getPdfPageCount(file) {
  if (!file) throw new Error("No file provided");
  if (file.type !== "application/pdf") throw new Error("Not a PDF file");

  const arrayBuffer = await file.arrayBuffer();
  const pdfDoc = await PDFDocument.load(arrayBuffer);

  return pdfDoc.getPageCount();
}
