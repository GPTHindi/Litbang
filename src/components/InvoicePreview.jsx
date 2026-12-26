import React, { useRef } from 'react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { Download } from 'lucide-react';

const INVOICE_TOKENS = {
  text: {
    primary: 'text-invoice-text-primary',
    muted: 'text-invoice-text-muted',
    onCorporate: 'text-invoice-surface-base',
    onCorporateSubtle: 'text-invoice-accent-corporate-subtle',
  },
  accent: {
    corporateText: 'text-invoice-accent-corporate',
    corporateBg: 'bg-invoice-accent-corporate',
    corporateBorder: 'border-invoice-accent-corporate',
    roseText: 'text-invoice-accent-rose',
    tealText: 'text-invoice-accent-teal',
  },
  surface: {
    base: 'bg-invoice-surface-base',
    subtle: 'bg-invoice-surface-subtle',
    muted: 'bg-invoice-surface-muted',
    creative: 'bg-invoice-surface-creative',
    card: 'bg-invoice-surface-card',
  },
  border: {
    default: 'border-invoice-border',
    subtle: 'border-invoice-border-subtle',
    strong: 'border-invoice-border-strong',
  },
  decorative: {
    roseBlob: 'bg-invoice-blob-rose',
    tealBlob: 'bg-invoice-blob-teal',
  },
};

const InvoicePreview = ({ formData, selectedTemplate }) => {
  const invoiceRef = useRef(null);

  const handleDownload = async () => {
    const element = invoiceRef.current;
    if (!element) return;

    try {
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
    <div className={`p-10 h-full flex flex-col ${INVOICE_TOKENS.surface.base} ${INVOICE_TOKENS.text.primary}`}>
      <div className="flex justify-between items-start mb-12">
        <div>
          <h1 className={`text-4xl font-light tracking-wider ${INVOICE_TOKENS.text.muted} uppercase mb-2`}>Invoice</h1>
          <p className={`text-sm ${INVOICE_TOKENS.text.muted}`}>Date: {date}</p>
        </div>
        {formData.logo ? (
          <img src={formData.logo} alt="Logo" className="h-16 object-contain" />
        ) : (
          <div className={`h-16 w-16 ${INVOICE_TOKENS.surface.subtle} rounded-full flex items-center justify-center ${INVOICE_TOKENS.text.muted} font-medium`}>Logo</div>
        )}
      </div>

      <div className="flex justify-between mb-16">
        <div>
          <h3 className={`text-sm font-semibold ${INVOICE_TOKENS.text.muted} uppercase mb-2`}>From</h3>
          <p className="font-medium">{companyName}</p>
          <p className={`whitespace-pre-line text-sm ${INVOICE_TOKENS.text.muted} mt-1`}>{address}</p>
          <p className={`text-sm ${INVOICE_TOKENS.text.muted} mt-1`}>{phone}</p>
          <p className={`text-sm ${INVOICE_TOKENS.text.muted} mt-1`}>{payeeName}</p>
        </div>
        <div className="text-right">
          <h3 className={`text-sm font-semibold ${INVOICE_TOKENS.text.muted} uppercase mb-2`}>Billed To</h3>
          <p className="font-medium">{payerName}</p>
        </div>
      </div>

      <div className={`mt-auto border-t ${INVOICE_TOKENS.border.default} pt-8 flex justify-between items-end`}>
        <p className={`text-sm ${INVOICE_TOKENS.text.muted}`}>Thank you for your business.</p>
        <div className="text-right">
          <p className={`text-sm font-medium ${INVOICE_TOKENS.text.muted} uppercase mb-1`}>Total Amount Paid</p>
          <p className="text-4xl font-light">${amount}</p>
        </div>
      </div>
    </div>
  );

  const renderCorporate = () => (
    <div className={`h-full flex flex-col ${INVOICE_TOKENS.surface.base} ${INVOICE_TOKENS.text.primary}`}>
      {/* Header Banner */}
      <div className={`${INVOICE_TOKENS.accent.corporateBg} ${INVOICE_TOKENS.text.onCorporate} p-8 flex justify-between items-center`}>
        <div className="flex items-center gap-4">
          {formData.logo ? (
            <div className={`${INVOICE_TOKENS.surface.base} p-2 rounded`}>
               <img src={formData.logo} alt="Logo" className="h-12 w-12 object-contain" />
            </div>
          ) : null}
          <div>
            <h1 className="text-2xl font-bold">{companyName}</h1>
            <p className={`${INVOICE_TOKENS.text.onCorporateSubtle} text-sm`}>{phone}</p>
          </div>
        </div>
        <div className="text-right">
          <h2 className="text-3xl font-bold uppercase tracking-widest">Receipt</h2>
          <p className={`${INVOICE_TOKENS.text.onCorporateSubtle} text-sm mt-1`}>Date: {date}</p>
        </div>
      </div>

      {/* Body */}
      <div className="p-8 flex-1 flex flex-col">
        <div className={`flex justify-between mb-12 border-b ${INVOICE_TOKENS.border.default} pb-8`}>
          <div className="w-1/2 pr-4">
            <h3 className={`text-sm font-bold ${INVOICE_TOKENS.text.primary} uppercase mb-2 border-b-2 ${INVOICE_TOKENS.accent.corporateBorder} inline-block pb-1`}>Company Details</h3>
            <p className={`whitespace-pre-line text-sm ${INVOICE_TOKENS.text.muted} mt-2`}>{address}</p>
            <p className={`text-sm ${INVOICE_TOKENS.text.muted} mt-1 font-medium`}>Representative: {payeeName}</p>
          </div>
          <div className={`w-1/2 pl-4 border-l ${INVOICE_TOKENS.border.default}`}>
            <h3 className={`text-sm font-bold ${INVOICE_TOKENS.text.primary} uppercase mb-2 border-b-2 ${INVOICE_TOKENS.accent.corporateBorder} inline-block pb-1`}>Billed To</h3>
            <p className={`text-sm ${INVOICE_TOKENS.text.muted} mt-2 font-medium`}>{payerName}</p>
          </div>
        </div>

        {/* Amount Box */}
        <div className={`mt-8 ${INVOICE_TOKENS.surface.muted} border ${INVOICE_TOKENS.border.default} rounded-lg p-6 text-center`}>
          <p className={`text-sm font-bold ${INVOICE_TOKENS.text.muted} uppercase tracking-widest mb-2`}>Total Amount Processed</p>
          <p className={`text-5xl font-bold ${INVOICE_TOKENS.accent.corporateText}`}>${amount}</p>
        </div>

        <div className="mt-auto text-center">
          <p className={`text-xs ${INVOICE_TOKENS.text.muted}`}>This is a computer-generated receipt.</p>
        </div>
      </div>
    </div>
  );

  const renderCreative = () => (
    <div className={`h-full flex flex-col ${INVOICE_TOKENS.surface.creative} relative overflow-hidden ${INVOICE_TOKENS.text.primary}`}>
      {/* Decorative blobs */}
      <div aria-hidden="true" className={`absolute top-0 right-0 w-44 h-44 ${INVOICE_TOKENS.decorative.roseBlob} rounded-full filter blur-2xl opacity-70 pointer-events-none`}></div>
      <div aria-hidden="true" className={`absolute bottom-0 left-0 w-56 h-56 ${INVOICE_TOKENS.decorative.tealBlob} rounded-full filter blur-2xl opacity-70 pointer-events-none`}></div>

      <div className="relative z-10 p-10 h-full flex flex-col">
        <div className="flex items-start justify-between mb-16">
          <div className={`w-20 h-20 ${INVOICE_TOKENS.surface.card} rounded-2xl shadow-sm border ${INVOICE_TOKENS.border.subtle} flex items-center justify-center p-2 transform -rotate-3`}>
            {formData.logo ? (
               <img src={formData.logo} alt="Logo" className="max-w-full max-h-full object-contain" />
            ) : (
              <span className={`text-xs font-bold ${INVOICE_TOKENS.text.muted}`}>LOGO</span>
            )}
          </div>
          <div className={`text-right ${INVOICE_TOKENS.surface.card} px-5 py-3 rounded-2xl shadow-sm border ${INVOICE_TOKENS.border.subtle}`}>
            <h1 className={`text-5xl font-black ${INVOICE_TOKENS.accent.roseText}`}>INVOICE</h1>
            <p className={`text-sm font-medium mt-2 ${INVOICE_TOKENS.text.muted}`}>{date}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8 mb-16">
          <div className={`${INVOICE_TOKENS.surface.card} p-6 rounded-2xl border ${INVOICE_TOKENS.border.subtle} shadow-sm`}>
            <p className={`text-xs font-bold ${INVOICE_TOKENS.accent.roseText} uppercase tracking-wider mb-2`}>From</p>
            <p className="font-bold text-xl">{companyName}</p>
            <p className={`whitespace-pre-line text-sm ${INVOICE_TOKENS.text.muted} mt-2`}>{address}</p>
            <p className={`text-sm ${INVOICE_TOKENS.text.muted} mt-1`}>{phone}</p>
            <p className={`text-sm ${INVOICE_TOKENS.text.muted} mt-2 italic`}>{payeeName}</p>
          </div>

          <div className={`${INVOICE_TOKENS.surface.card} p-6 rounded-2xl border ${INVOICE_TOKENS.border.subtle} shadow-sm`}>
            <p className={`text-xs font-bold ${INVOICE_TOKENS.accent.tealText} uppercase tracking-wider mb-2`}>To</p>
            <p className="font-bold text-xl">{payerName}</p>
          </div>
        </div>

        <div className={`mt-auto ${INVOICE_TOKENS.surface.card} p-6 rounded-2xl border ${INVOICE_TOKENS.border.subtle} shadow-sm`}>
          <div className={`flex items-end justify-between border-b-4 ${INVOICE_TOKENS.border.strong} pb-4`}>
            <p className={`font-bold ${INVOICE_TOKENS.text.muted} uppercase tracking-widest`}>Amount Paid</p>
            <p className="text-6xl font-black tracking-tighter">${amount}</p>
          </div>
          <p className={`text-center mt-6 text-sm font-medium ${INVOICE_TOKENS.text.muted}`}>Thank you! ✨</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="w-full max-w-[800px] flex flex-col items-center">

      {/* Action Bar */}
      <div className="w-full flex justify-end mb-4">
        <button
          onClick={handleDownload}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg font-medium shadow-sm transition-colors"
        >
          <Download size={18} />
          Download PDF
        </button>
      </div>

      {/* A4 Preview Container */}
      <div
        className="bg-white w-full shadow-lg rounded-sm overflow-hidden"
        style={{ aspectRatio: '210/297' }} // A4 aspect ratio
      >
        <div ref={invoiceRef} className={`w-full h-full ${INVOICE_TOKENS.surface.base} ${INVOICE_TOKENS.text.primary}`}>
          {selectedTemplate === 'minimalist' && renderMinimalist()}
          {selectedTemplate === 'corporate' && renderCorporate()}
          {selectedTemplate === 'creative' && renderCreative()}
        </div>
      </div>

    </div>
  );
};

export default InvoicePreview;
