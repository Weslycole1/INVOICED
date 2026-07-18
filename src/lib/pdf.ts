import type { RefObject } from 'react';

export const generatePdfFromElement = async (
  element: HTMLElement,
  filename = 'invoice.pdf'
) => {
  const [{ default: html2canvas }, { default: jsPDF }] = await Promise.all([
    import('html2canvas'),
    import('jspdf'),
  ]);

  const canvas = await html2canvas(element, { scale: 2, useCORS: true });
  const imgData = canvas.toDataURL('image/png');
  const pdf = new jsPDF('p', 'mm', 'a4');
  const pdfWidth = pdf.internal.pageSize.getWidth();
  const imgHeight = (canvas.height * pdfWidth) / canvas.width;

  pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, imgHeight);
  pdf.save(filename);
};

export const printInvoice = (previewRef: RefObject<HTMLDivElement | null>) => {
  if (!previewRef.current) return;

  const printWindow = window.open('', '_blank');
  if (!printWindow) return;

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>Print Invoice</title>
        <style>
          body { margin: 0; padding: 20px; font-family: sans-serif; }
          @media print { body { padding: 0; } }
        </style>
      </head>
      <body>${previewRef.current.innerHTML}</body>
    </html>
  `);
  printWindow.document.close();
  printWindow.focus();
  printWindow.print();
  printWindow.close();
};
