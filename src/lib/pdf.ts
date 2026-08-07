import type { RefObject } from 'react';

const MM_TO_PX = 3.779527559;

export const generatePdfFromElement = async (
  element: HTMLElement,
  filename = 'invoice.pdf'
) => {
  const [{ default: html2canvas }, { default: jsPDF }] = await Promise.all([
    import('html2canvas'),
    import('jspdf'),
  ]);

  const pdf = new jsPDF('p', 'mm', 'a4');
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const marginMm = 12;
  const contentWidthMm = pageWidth - marginMm * 2;
  const contentHeightMm = pageHeight - marginMm * 2;
  const contentWidthPx = Math.round(contentWidthMm * MM_TO_PX);
  const contentHeightPx = Math.round(contentHeightMm * MM_TO_PX);

  const originalWidth = element.style.width;
  const originalMaxWidth = element.style.maxWidth;
  const originalPadding = element.style.padding;
  const originalBackground = element.style.background;
  const originalOverflow = element.style.overflow;
  const originalDisplay = element.style.display;
  const originalBoxSizing = element.style.boxSizing;

  try {
    element.style.width = `${contentWidthPx}px`;
    element.style.maxWidth = `${contentWidthPx}px`;
    element.style.padding = '0';
    element.style.background = '#ffffff';
    element.style.overflow = 'visible';
    element.style.display = 'block';
    element.style.boxSizing = 'border-box';

    const clone = element.cloneNode(true) as HTMLElement;
    clone.setAttribute('data-pdf-clone', 'true');
    clone.style.width = `${contentWidthPx}px`;
    clone.style.maxWidth = `${contentWidthPx}px`;
    clone.style.padding = '0';
    clone.style.background = '#ffffff';
    clone.style.overflow = 'visible';
    clone.style.display = 'block';
    clone.style.boxSizing = 'border-box';
    clone.style.position = 'fixed';
    clone.style.left = '-9999px';
    clone.style.top = '0';
    clone.style.zIndex = '-1';
    document.body.appendChild(clone);

    await new Promise((resolve) => window.setTimeout(resolve, 0));

    const canvas = await html2canvas(clone, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#ffffff',
      logging: false,
      width: clone.scrollWidth || contentWidthPx,
      height: clone.scrollHeight || contentHeightPx,
      windowWidth: clone.scrollWidth || contentWidthPx,
      scrollX: 0,
      scrollY: 0,
    });

    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;
    const pageHeightPx = Math.max(1400, Math.round(contentHeightMm * MM_TO_PX * 2));

    let offsetY = 0;
    let pageNumber = 0;

    while (offsetY < canvasHeight) {
      const sliceHeight = Math.min(pageHeightPx, canvasHeight - offsetY);
      const pageCanvas = document.createElement('canvas');
      pageCanvas.width = canvasWidth;
      pageCanvas.height = sliceHeight;

      const context = pageCanvas.getContext('2d');
      if (!context) {
        throw new Error('Unable to create PDF canvas context.');
      }

      context.drawImage(canvas, 0, offsetY, canvasWidth, sliceHeight, 0, 0, canvasWidth, sliceHeight);

      const imgData = pageCanvas.toDataURL('image/png');
      const imgHeightMm = (sliceHeight / canvasWidth) * contentWidthMm;

      if (pageNumber > 0) {
        pdf.addPage();
      }

      pdf.addImage(imgData, 'PNG', marginMm, marginMm, contentWidthMm, imgHeightMm);
      offsetY += sliceHeight;
      pageNumber += 1;
    }

    pdf.setProperties({
      title: filename.replace(/\.pdf$/i, ''),
      subject: 'Invoice',
    });
    pdf.save(filename);
  } finally {
    element.style.width = originalWidth;
    element.style.maxWidth = originalMaxWidth;
    element.style.padding = originalPadding;
    element.style.background = originalBackground;
    element.style.overflow = originalOverflow;
    element.style.display = originalDisplay;
    element.style.boxSizing = originalBoxSizing;

    document.body.querySelectorAll<HTMLElement>('[data-pdf-clone]').forEach((node) => node.remove());
  }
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
