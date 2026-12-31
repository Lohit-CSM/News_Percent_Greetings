import { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Download,
  Upload,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ArrowRight
} from 'lucide-react';
import { apiRequest, downloadTemplateUrl } from '../api/client.js';
import { useToast } from '../components/Toast.jsx';

export function AdminBulkImportPage() {
  const { showToast } = useToast();
  const fileRef = useRef(null);

  const [previewData, setPreviewData] = useState(null);
  const [templateId, setTemplateId] = useState('editorial-ivory');
  const [skipDuplicates, setSkipDuplicates] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError('');
    setResult(null);
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const data = await apiRequest('/import/preview', {
        method: 'POST',
        body: formData,
        isFormData: true
      });
      setPreviewData(data);
      showToast(`Validated ${data.summary.totalRows} row(s) from ${file.name}.`);
    } catch (err) {
      setPreviewData(null);
      setError(err.message || 'Could not parse the uploaded file.');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const validRowsToImport = previewData
    ? previewData.rows.filter((r) => {
        if (r.status === 'invalid') return false;
        if (skipDuplicates && (r.status === 'duplicate_db' || r.status === 'duplicate_file')) {
          return false;
        }
        return true;
      })
    : [];

  const handleConfirmImport = async () => {
    if (!validRowsToImport.length) {
      showToast('No valid rows available to import.', 'error');
      return;
    }

    setImporting(true);
    setError('');
    try {
      const data = await apiRequest('/import/confirm', {
        method: 'POST',
        body: {
          templateId,
          skipDuplicates,
          rows: validRowsToImport.map((r) => ({
            fullName: r.fullName,
            designation: r.designation,
            organisation: r.organisation,
            message: r.message
          }))
        }
      });
      setResult(data);
      setPreviewData(null);
      showToast(`Generated ${data.importedCount} personalised greeting link(s).`);
    } catch (err) {
      setError(err.message || 'Bulk import failed.');
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-np-rule pb-6">
        <p className="np-eyebrow">Batch Processing</p>
        <h1 className="mt-1 font-serif text-3xl text-np-black sm:text-4xl">Bulk Import</h1>
        <p className="mt-1.5 text-sm text-np-muted">
          Upload a CSV or Excel sheet with <strong>Full Name</strong>, <strong>Designation</strong>,{' '}
          <strong>Organisation / Institution</strong>, and <strong>Personalised Message</strong>.
          Photographs can be uploaded separately afterward.
        </p>
      </div>

      {/* Step 1 & 2 */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="np-panel p-6">
          <p className="np-eyebrow">Step 1 · Template</p>
          <h2 className="mt-1 font-serif text-2xl text-np-black">Download Import Template</h2>
          <p className="mt-2 text-sm text-np-muted">
            Use the official column layout so names, designations, organisations, and custom
            messages validate cleanly.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <a href={downloadTemplateUrl('xlsx')} className="np-btn-secondary">
              <Download className="h-4 w-4" />
              <span>Excel (.xlsx)</span>
            </a>
            <a href={downloadTemplateUrl('csv')} className="np-btn-secondary">
              <Download className="h-4 w-4" />
              <span>CSV (.csv)</span>
            </a>
          </div>
        </section>

        <section className="np-panel p-6">
          <p className="np-eyebrow">Step 2 · Upload</p>
          <h2 className="mt-1 font-serif text-2xl text-np-black">Upload Spreadsheet</h2>
          <p className="mt-2 text-sm text-np-muted">
            Files are validated and checked for duplicates before anything is saved to MongoDB.
          </p>
          <div className="mt-5">
            <input
              ref={fileRef}
              type="file"
              accept=".csv,.xlsx,.xls"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
              className="np-btn-primary"
            >
              {uploading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Validating file…</span>
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4" />
                  <span>Choose CSV / Excel File</span>
                </>
              )}
            </button>
          </div>
        </section>
      </div>

      {error && (
        <div className="border-l-4 border-red-700 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
          {error}
        </div>
      )}

      {/* Import Result Summary */}
      {result && (
        <section className="np-panel border-l-4 border-l-np-yellow p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="np-eyebrow">Import Complete</p>
              <h2 className="mt-1 font-serif text-2xl text-np-black">
                {result.importedCount} greeting link{result.importedCount === 1 ? '' : 's'} created
              </h2>
              {result.skippedCount > 0 && (
                <p className="mt-1 text-sm text-np-muted">
                  {result.skippedCount} duplicate row(s) skipped.
                </p>
              )}
            </div>
            <Link to="/admin/recipients" className="np-btn-primary">
              <span>View Recipients</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {result.created?.length > 0 && (
            <div className="mt-5 max-h-60 overflow-y-auto border-t border-np-rule pt-4">
              <ul className="divide-y divide-np-sand text-sm">
                {result.created.slice(0, 20).map((r) => (
                  <li key={r.id} className="flex items-center justify-between gap-3 py-2">
                    <span className="font-semibold text-np-black">{r.fullName}</span>
                    <span className="font-mono text-xs text-np-subtle">/greetings/{r.slug}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      {/* Preview Table */}
      {previewData && (
        <section className="np-panel overflow-hidden">
          <div className="border-b border-np-rule bg-np-ivory px-6 py-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap gap-4 text-xs font-bold uppercase tracking-wider">
                <span className="text-np-charcoal">Total: {previewData.summary.totalRows}</span>
                <span className="inline-flex items-center gap-1 text-emerald-800">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Valid: {previewData.summary.valid}
                </span>
                <span className="inline-flex items-center gap-1 text-amber-800">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  Duplicates:{' '}
                  {previewData.summary.duplicatesInDb + previewData.summary.duplicatesInFile}
                </span>
                <span className="inline-flex items-center gap-1 text-red-700">
                  <XCircle className="h-3.5 w-3.5" />
                  Invalid: {previewData.summary.invalid}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <select
                  value={templateId}
                  onChange={(e) => setTemplateId(e.target.value)}
                  className="np-input w-auto py-1.5 text-xs"
                  aria-label="Template for imported greetings"
                >
                  <option value="editorial-ivory">Editorial Ivory</option>
                  <option value="press-yellow">Press Yellow Frame</option>
                  <option value="classic-monograph">Classic Monograph</option>
                </select>

                <label className="inline-flex items-center gap-2 text-xs font-semibold text-np-charcoal">
                  <input
                    type="checkbox"
                    checked={skipDuplicates}
                    onChange={(e) => setSkipDuplicates(e.target.checked)}
                    className="h-4 w-4 accent-np-charcoal"
                  />
                  <span>Skip duplicates</span>
                </label>

                <button
                  type="button"
                  disabled={importing || !validRowsToImport.length}
                  onClick={handleConfirmImport}
                  className="np-btn-accent py-2 text-xs"
                >
                  {importing ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Generating…</span>
                    </>
                  ) : (
                    <span>Generate {validRowsToImport.length} Greeting(s)</span>
                  )}
                </button>
              </div>
            </div>
          </div>

          <div className="max-h-[460px] overflow-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead className="sticky top-0 border-b border-np-rule bg-white font-bold uppercase tracking-[0.1em] text-np-muted">
                <tr>
                  <th className="px-4 py-3">Row</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Full Name</th>
                  <th className="px-4 py-3">Designation</th>
                  <th className="px-4 py-3">Organisation</th>
                  <th className="px-4 py-3">Notes / Message</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-np-sand">
                {previewData.rows.map((row) => (
                  <tr
                    key={row.rowNumber}
                    className={
                      row.status === 'invalid'
                        ? 'bg-red-50/50'
                        : row.status !== 'valid'
                          ? 'bg-amber-50/50'
                          : ''
                    }
                  >
                    <td className="px-4 py-2.5 font-mono text-np-subtle">{row.rowNumber}</td>
                    <td className="px-4 py-2.5 font-bold uppercase">
                      {row.status === 'valid' && <span className="text-emerald-800">Valid</span>}
                      {row.status === 'duplicate_db' && (
                        <span className="text-amber-800">Exists</span>
                      )}
                      {row.status === 'duplicate_file' && (
                        <span className="text-amber-800">Duplicate</span>
                      )}
                      {row.status === 'invalid' && <span className="text-red-700">Error</span>}
                    </td>
                    <td className="px-4 py-2.5 font-semibold text-np-black">
                      {row.fullName || '—'}
                    </td>
                    <td className="px-4 py-2.5 text-np-muted">{row.designation || '—'}</td>
                    <td className="px-4 py-2.5 text-np-muted">{row.organisation || '—'}</td>
                    <td className="max-w-xs truncate px-4 py-2.5 text-np-muted">
                      {row.errors?.length ? (
                        <span className="font-medium text-red-700">{row.errors.join(' ')}</span>
                      ) : row.message ? (
                        row.message
                      ) : (
                        <span className="italic text-np-subtle">Uses default message</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
