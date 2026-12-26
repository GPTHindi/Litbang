import React, { useRef, useState } from 'react';
import { Download } from 'lucide-react';

let pdfLibsPromise = null;

const loadPdfLibs = () => {
  if (!pdfLibsPromise) {
    pdfLibsPromise = Promise.all([import('html2canvas'), import('jspdf')])
      .then(([html2canvasModule, jspdfModule]) => ({
        html2canvas: html2canvasModule.default ?? html2canvasModule,
        jsPDF: jspdfModule.default ?? jspdfModule.jsPDF,
      }))
      .catch((error) => {
        pdfLibsPromise = null;
        throw error;
      });
  }
  return pdfLibsPromise;
};

const prefetchPdfLibs = () => {
  loadPdfLibs().catch(() => {
    // Ignore background prefetch errors; clicking Download PDF will retry and alert.
  });
};

const InvoicePreview = ({ formData, selectedTemplate }) => {
  const invoiceRef = useRef(null);
  const isDownloadingRef = useRef(false);
  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownload = async () => {
    const element = invoiceRef.current;
    if (!element || isDownloadingRef.current) return;

    isDownloadingRef.current = true;
    setIsDownloading(true);

    try {
      const { html2canvas, jsPDF } = await loadPdfLibs();

      // Capture the element using html2canvas
      const canvas = await html2canvas(element, {
        scale: 2, // Higher scale for better resolution
        useCORS: true,
        logging: false
      });

      const imgData = canvas.toDataURL('image/png');

      // Calculate PDF dimensions (A4 is 210x297 mm)
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Invoice_${formData.payerName || 'Client'}.pdf`);
    } catch (error) {
      console.error('Failed to generate PDF:', error);
      alert('Failed to generate PDF. Please try again.');
    } finally {
      isDownloadingRef.current = false;
      setIsDownloading(false);
    }
  };

  // Safe display fallbacks
  const companyName = formData.companyName || 'Company Name';
  const address = formData.companyAddress || '123 Business Rd\nCity, State 12345';
  const phone = formData.phone || '(555) 123-4567';
  const payerName = formData.payerName || 'Client Name';
  const payeeName = formData.payeeName || 'Your Name';
  const amount = formData.amount ? parseFloat(formData.amount).toFixed(2) : '0.00';
  const date = formData.date ? new Date(formData.date).toLocaleDateString() : new Date().toLocaleDateString();

  const renderMinimalist = () => (
    <div className="p-10 h-full flex flex-col bg-white text-gray-800">
      <div className="flex justify-between items-start mb-12">
        <div>
          <h1 className="text-4xl font-light tracking-wider text-gray-400 uppercase mb-2">Invoice</h1>
          <p className="text-sm text-gray-500">Date: {date}</p>
        </div>
        {formData.logo ? (
          <img src={formData.logo} alt="Logo" className="h-16 object-contain" />
        ) : (
          <div className="h-16 w-16 bg-gray-100 rounded-full flex items-center justify-center text-gray-400 font-medium">Logo</div>
        )}
      </div>

      <div className="flex justify-between mb-16">
        <div>
          <h3 className="text-sm font-semibold text-gray-400 uppercase mb-2">From</h3>
          <p className="font-medium">{companyName}</p>
          <p className="whitespace-pre-line text-sm text-gray-600 mt-1">{address}</p>
          <p className="text-sm text-gray-600 mt-1">{phone}</p>
          <p className="text-sm text-gray-600 mt-1">{payeeName}</p>
        </div>
        <div className="text-right">
          <h3 className="text-sm font-semibold text-gray-400 uppercase mb-2">Billed To</h3>
          <p className="font-medium">{payerName}</p>
        </div>
      </div>

      <div className="mt-auto border-t border-gray-200 pt-8 flex justify-between items-end">
        <p className="text-sm text-gray-500">Thank you for your business.</p>
        <div className="text-right">
          <p className="text-sm font-medium text-gray-500 uppercase mb-1">Total Amount Paid</p>
          <p className="text-4xl font-light">${amount}</p>
        </div>
      </div>
    </div>
  );

  const renderCorporate = () => (
    <div className="h-full flex flex-col bg-white">
      {/* Header Banner */}
      <div className="bg-blue-800 text-white p-8 flex justify-between items-center">
        <div className="flex items-center gap-4">
          {formData.logo ? (
            <div className="bg-white p-2 rounded">
               <img src={formData.logo} alt="Logo" className="h-12 w-12 object-contain" />
            </div>
          ) : null}
          <div>
            <h1 className="text-2xl font-bold">{companyName}</h1>
            <p className="text-blue-200 text-sm">{phone}</p>
          </div>
        </div>
        <div className="text-right">
          <h2 className="text-3xl font-bold uppercase tracking-widest">Receipt</h2>
          <p className="text-blue-200 text-sm mt-1">Date: {date}</p>
        </div>
      </div>

      {/* Body */}
      <div className="p-8 flex-1 flex flex-col">
        <div className="flex justify-between mb-12 border-b border-gray-200 pb-8">
          <div className="w-1/2 pr-4">
            <h3 className="text-sm font-bold text-gray-800 uppercase mb-2 border-b-2 border-blue-800 inline-block pb-1">Company Details</h3>
            <p className="whitespace-pre-line text-sm text-gray-600 mt-2">{address}</p>
            <p className="text-sm text-gray-600 mt-1 font-medium">Representative: {payeeName}</p>
          </div>
          <div className="w-1/2 pl-4 border-l border-gray-200">
            <h3 className="text-sm font-bold text-gray-800 uppercase mb-2 border-b-2 border-blue-800 inline-block pb-1">Billed To</h3>
            <p className="text-sm text-gray-600 mt-2 font-medium">{payerName}</p>
          </div>
        </div>

        {/* Amount Box */}
        <div className="mt-8 bg-gray-50 border border-gray-200 rounded-lg p-6 text-center">
          <p className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-2">Total Amount Processed</p>
          <p className="text-5xl font-bold text-blue-800">${amount}</p>
        </div>

        <div className="mt-auto text-center">
          <p className="text-xs text-gray-400">This is a computer-generated receipt.</p>
        </div>
      </div>
    </div>
  );

  const renderCreative = () => (
    <div className="h-full flex flex-col bg-[#fdfbf7] relative overflow-hidden text-gray-800">
      {/* Decorative blobs */}
      <div className="absolute top-[-50px] right-[-50px] w-48 h-48 bg-rose-200 rounded-full mix-blend-multiply filter blur-2xl opacity-70"></div>
      <div className="absolute bottom-[-50px] left-[-50px] w-64 h-64 bg-teal-200 rounded-full mix-blend-multiply filter blur-2xl opacity-70"></div>

      <div className="relative z-10 p-10 h-full flex flex-col">
        <div className="flex items-start justify-between mb-16">
          <div className="w-20 h-20 bg-white rounded-2xl shadow-sm border border-gray-100 flex items-center justify-center p-2 transform -rotate-3">
            {formData.logo ? (
               <img src={formData.logo} alt="Logo" className="max-w-full max-h-full object-contain" />
            ) : (
              <span className="text-xs font-bold text-gray-300">LOGO</span>
            )}
          </div>
          <div className="text-right">
            <h1 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-rose-400 to-teal-500">INVOICE</h1>
            <p className="text-sm font-medium mt-2 text-gray-500">{date}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8 mb-16">
          <div className="bg-white/60 p-6 rounded-2xl backdrop-blur-sm border border-white/50 shadow-sm">
            <p className="text-xs font-bold text-rose-400 uppercase tracking-wider mb-2">From</p>
            <p className="font-bold text-xl">{companyName}</p>
            <p className="whitespace-pre-line text-sm text-gray-600 mt-2">{address}</p>
            <p className="text-sm text-gray-600 mt-1">{phone}</p>
            <p className="text-sm text-gray-600 mt-2 italic">{payeeName}</p>
          </div>

          <div className="bg-white/60 p-6 rounded-2xl backdrop-blur-sm border border-white/50 shadow-sm">
            <p className="text-xs font-bold text-teal-500 uppercase tracking-wider mb-2">To</p>
            <p className="font-bold text-xl">{payerName}</p>
          </div>
        </div>

        <div className="mt-auto">
          <div className="flex items-end justify-between border-b-4 border-gray-800 pb-4">
            <p className="font-bold text-gray-400 uppercase tracking-widest">Amount Paid</p>
            <p className="text-6xl font-black tracking-tighter">${amount}</p>
          </div>
          <p className="text-center mt-8 text-sm font-medium text-gray-500">Thank you! ✨</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="w-full max-w-[800px] flex flex-col items-center">

      {/* Action Bar */}
      <div className="w-full flex justify-end mb-4">
        <button
          type="button"
          onClick={handleDownload}
          onMouseEnter={prefetchPdfLibs}
          onFocus={prefetchPdfLibs}
          disabled={isDownloading}
          aria-busy={isDownloading}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed text-white px-5 py-2.5 rounded-lg font-medium shadow-sm transition-colors"
        >
          <Download size={18} />
          {isDownloading ? 'Generating PDF...' : 'Download PDF'}
        </button>
      </div>

      {/* A4 Preview Container */}
      <div
        className="bg-white w-full shadow-lg rounded-sm overflow-hidden"
        style={{ aspectRatio: '210/297' }} // A4 aspect ratio
      >
        <div ref={invoiceRef} className="w-full h-full">
          {selectedTemplate === 'minimalist' && renderMinimalist()}
          {selectedTemplate === 'corporate' && renderCorporate()}
          {selectedTemplate === 'creative' && renderCreative()}
        </div>
      </div>

    </div>
  );
};

export default InvoicePreview;
