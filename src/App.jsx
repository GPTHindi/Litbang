import { useState } from 'react'
import InvoiceForm from './components/InvoiceForm'
import InvoicePreview from './components/InvoicePreview'

function App() {
  const [formData, setFormData] = useState({
    logo: null,
    companyName: '',
    companyAddress: '',
    phone: '',
    payerName: '',
    payeeName: '',
    amount: '',
    date: new Date().toISOString().split('T')[0],
  })

  const [selectedTemplate, setSelectedTemplate] = useState('minimalist') // minimalist, corporate, creative

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col font-sans text-gray-800">
      <header className="bg-white shadow-sm py-4 px-6 border-b border-gray-200">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-800">Invoice Generator</h1>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 lg:p-8 flex flex-col lg:flex-row gap-8">
        {/* Left Column: Form & Settings */}
        <div className="w-full lg:w-[450px] shrink-0 flex flex-col gap-6">
          <InvoiceForm
            formData={formData}
            setFormData={setFormData}
            selectedTemplate={selectedTemplate}
            setSelectedTemplate={setSelectedTemplate}
          />
        </div>

        {/* Right Column: Preview & Export */}
        <div className="w-full flex-1 flex flex-col items-center gap-6">
          <InvoicePreview
            formData={formData}
            selectedTemplate={selectedTemplate}
          />
        </div>
      </main>
    </div>
  )
}

export default App
