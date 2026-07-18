import React, { useState } from 'react';
import { generatePdfFromElement, printInvoice } from '../../lib/pdf';

interface DownloadButtonProps {
  previewRef: React.RefObject<HTMLDivElement | null>;
  filename?: string;
  showPrint?: boolean;
}

const DownloadButton: React.FC<DownloadButtonProps> = ({
  previewRef,
  filename = 'invoice.pdf',
  showPrint = true,
}) => {
  const [isGenerating, setIsGenerating] = useState(false);

  const handleDownload = async () => {
    if (!previewRef.current) return;

    try {
      setIsGenerating(true);
      await generatePdfFromElement(previewRef.current, filename);
    } catch (error) {
      console.error('Error generating PDF:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      {showPrint && (
        <button
          type="button"
          onClick={() => printInvoice(previewRef)}
          className="border border-[#374151] text-[#9CA3AF] hover:text-white hover:border-[#3B82F6] rounded-full font-medium px-4 py-2 transition-colors duration-200 text-sm"
        >
          Print
        </button>
      )}
      <button
        type="button"
        onClick={handleDownload}
        disabled={isGenerating}
        className={`bg-[#3B82F6] hover:bg-[#2563EB] text-white rounded-full font-medium px-6 py-2 transition-colors duration-200 shadow-lg shadow-blue-500/20 text-sm sm:text-base ${isGenerating ? 'opacity-70 cursor-not-allowed' : ''}`}
      >
        {isGenerating ? 'Generating...' : 'Download PDF'}
      </button>
    </div>
  );
};

export default DownloadButton;
