import { useState, useEffect } from 'react'
import { supabase, TABLES } from '@/lib/supabase'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { FileText, Upload } from 'lucide-react'

export default function ProjectDocuments({ projectId }) {
  const [documents, setDocuments] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDocuments()
  }, [projectId])

  const fetchDocuments = async () => {
    try {
      const { data, error } = await supabase
        .from(TABLES.DOCUMENTS)
        .select('*')
        .eq('project_id', projectId)

      if (error) throw error
      setDocuments(data || [])
    } catch (error) {
      console.error('Error fetching documents:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>
            <Upload className="w-5 h-5 inline mr-2" />
            Documents Upload
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="p-8 bg-blue-50 rounded-lg text-center">
            <Upload className="w-16 h-16 mx-auto mb-4 text-blue-600" />
            <h3 className="text-lg font-medium text-slate-900 mb-2">
              Document Upload Feature
            </h3>
            <p className="text-sm text-slate-600 mb-4">
              This feature requires Cloudinary configuration for file storage.
            </p>
            <p className="text-xs text-slate-500">
              Configure your Cloudinary credentials to enable uploads for:<br/>
              • Quotation / Penawaran<br/>
              • BAST<br/>
              • Invoice<br/>
              • Other Documents
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>
            <FileText className="w-5 h-5 inline mr-2" />
            Documents List
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-12 text-slate-400">Loading documents...</div>
          ) : documents.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="w-16 h-16 mx-auto mb-4 text-slate-300" />
              <p className="text-slate-400">No documents uploaded yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {documents.map(doc => (
                <div
                  key={doc.id}
                  className="p-4 bg-slate-50 rounded-lg"
                >
                  <p className="font-medium">{doc.file_name}</p>
                  <p className="text-sm text-slate-600 mt-1">{doc.document_type}</p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}