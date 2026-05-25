import React, { useState } from 'react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

interface DownloadButtonProps {
  previewRef: React.RefObject<HTMLDivElement | null>;
}

const DownloadButton: React.FC<DownloadButtonProps> = ({ previewRef }) => {
  const [isGenerating, setIsGenerating] = useState(false);

  const handleDownload = async () => {
    if (!previewRef.current) return;

    try {
      setIsGenerating(true);
      const element = previewRef.current;
      
      // Capture canvas
      const canvas = await html2canvas(element, { scale: 2 });
      const imgData = canvas.toDataURL('image/png');
      
      // Initialize jsPDF
      const pdf = new jsPDF('p', 'mm', 'a4');
      
      // Calculate dimensions maintaining aspect ratio for A4
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const imgWidth = pdfWidth;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      // Add image to PDF
      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
      
      // Save PDF
      pdf.save('invoice.pdf');
    } catch (error) {
      console.error('Error generating PDF:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <button
      onClick={handleDownload}
      disabled={isGenerating}
      className={`bg-[#3B82F6] hover:bg-[#2563EB] text-white rounded-full font-medium px-6 py-2 transition-colors duration-200 shadow-lg shadow-blue-500/20 text-sm sm:text-base ${isGenerating ? 'opacity-70 cursor-not-allowed' : ''}`}
    >
      {isGenerating ? 'Generating...' : 'Download PDF'}
    </button>
  );
};

export default DownloadButton;
