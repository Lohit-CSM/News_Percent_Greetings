import { useState, useEffect, useRef } from 'react';
import { X, Upload, Trash2, Loader2, ImageIcon } from 'lucide-react';
import { apiRequest } from '../api/client.js';
import { useToast } from './Toast.jsx';
import { getInitials } from '../utils/format.js';

const TEMPLATE_OPTIONS = [
  { id: 'editorial-ivory', label: 'Editorial Ivory' },
  { id: 'press-yellow', label: 'Press Yellow Frame' },
  { id: 'classic-monograph', label: 'Classic Monograph' }
];

/**
 * Strict 5-field Recipient Form:
 * 1. Full Name (Mandatory)
 * 2. Designation (Optional)
 * 3. Organisation / Institution (Optional)
 * 4. Photograph (Optional - Cloudinary upload)
 * 5. Personalised Message (Optional)
 *
 * No phone, email, or category fields by design.
 */
export function RecipientModal({ isOpen, onClose, recipient, defaultTemplateId, onSaved }) {
  const { showToast } = useToast();
  const fileInputRef = useRef(null);

  const [fullName, setFullName] = useState('');
  const [designation, setDesignation] = useState('');
  const [organisation, setOrganisation] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [photoPublicId, setPhotoPublicId] = useState('');
  const [message, setMessage] = useState('');
  const [templateId, setTemplateId] = useState(defaultTemplateId || 'editorial-ivory');

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (recipient) {
      setFullName(recipient.fullName || '');
      setDesignation(recipient.designation || '');
      setOrganisation(recipient.organisation || '');
      setPhotoUrl(recipient.photoUrl || '');
      setPhotoPublicId(recipient.photoPublicId || '');
      setMessage(recipient.message || '');
      setTemplateId(recipient.templateId || defaultTemplateId || 'editorial-ivory');
    } else {
      setFullName('');
      setDesignation('');
      setOrganisation('');
      setPhotoUrl('');
      setPhotoPublicId('');
      setMessage('');
      setTemplateId(defaultTemplateId || 'editorial-ivory');
    }
  }, [isOpen, recipient, defaultTemplateId]);

  if (!isOpen) return null;

  const handlePhotoSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      setError('Please select a JPG, JPEG, PNG, or WebP photograph.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Photograph size must be 5 MB or less.');
      return;
    }

    setError('');
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('photo', file);
      const data = await apiRequest('/recipients/upload-photo', {
        method: 'POST',
        body: formData,
        isFormData: true
      });
      setPhotoUrl(data.photoUrl);
      setPhotoPublicId(data.photoPublicId);
      showToast('Photograph uploaded and optimized.');
    } catch (err) {
      setError(err.message || 'Could not upload photograph.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleRemovePhoto = () => {
    setPhotoUrl('');
    setPhotoPublicId('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedName = fullName.trim();
    if (!trimmedName) {
      setError('Full Name is mandatory.');
      return;
    }

    setError('');
    setSaving(true);
    try {
      const payload = {
        fullName: trimmedName,
        designation: designation.trim(),
        organisation: organisation.trim(),
        photoUrl: photoUrl.trim(),
        photoPublicId: photoPublicId.trim(),
        message: message.trim(),
        templateId
      };

      const data = recipient
        ? await apiRequest(`/recipients/${recipient.id}`, { method: 'PUT', body: payload })
        : await apiRequest('/recipients', { method: 'POST', body: payload });

      showToast(
        recipient ? 'Recipient details updated.' : 'Recipient added and greeting link generated.'
      );
      onSaved(data.recipient);
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to save recipient.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-np-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="recipient-modal-title"
    >
      <div className="flex max-h-[92vh] w-full max-w-2xl flex-col border border-np-charcoal bg-np-paper shadow-editorial">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-np-rule px-6 py-4">
          <div>
            <p className="np-eyebrow">{recipient ? 'Edit Recipient' : 'New Recipient'}</p>
            <h2 id="recipient-modal-title" className="mt-0.5 font-serif text-2xl text-np-black">
              {recipient ? recipient.fullName : 'Add Greeting Recipient'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-np-muted transition-colors hover:text-np-black"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-5">
          {error && (
            <div className="mb-5 border-l-4 border-red-700 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
              {error}
            </div>
          )}

          {/* Photograph Upload */}
          <div className="mb-6 flex flex-col gap-4 border border-np-rule bg-np-ivory p-4 sm:flex-row sm:items-center">
            <div className="relative h-28 w-24 shrink-0 overflow-hidden border border-np-rule bg-np-beige">
              {photoUrl ? (
                <img src={photoUrl} alt="Preview" className="h-full w-full object-cover object-top" />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center text-np-muted">
                  {fullName.trim() ? (
                    <span className="font-serif text-2xl text-np-charcoal">
                      {getInitials(fullName)}
                    </span>
                  ) : (
                    <ImageIcon className="h-6 w-6 opacity-50" />
                  )}
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 h-[3px] bg-np-yellow" />
            </div>

            <div className="flex-1">
              <p className="text-xs font-bold uppercase tracking-[0.1em] text-np-charcoal">
                Photograph <span className="font-normal text-np-muted">(Optional)</span>
              </p>
              <p className="mt-1 text-xs text-np-muted">
                JPG, JPEG, PNG or WebP (max 5 MB). Stored &amp; optimized via Cloudinary.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                  onChange={handlePhotoSelect}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="np-btn-secondary py-2 text-xs"
                >
                  {uploading ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Uploading…</span>
                    </>
                  ) : (
                    <>
                      <Upload className="h-3.5 w-3.5" />
                      <span>{photoUrl ? 'Replace Photo' : 'Upload Photo'}</span>
                    </>
                  )}
                </button>
                {photoUrl && (
                  <button
                    type="button"
                    onClick={handleRemovePhoto}
                    className="np-btn-danger py-2 text-xs"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Remove</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {/* Full Name */}
            <div className="sm:col-span-2">
              <label htmlFor="rf-fullName" className="np-label">
                Full Name <span className="text-red-700">*</span>
              </label>
              <input
                id="rf-fullName"
                type="text"
                required
                maxLength={120}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g., Dr. Ramesh Kumar"
                className="np-input"
              />
            </div>

            {/* Designation */}
            <div>
              <label htmlFor="rf-designation" className="np-label">
                Designation <span className="font-normal text-np-subtle">(Optional)</span>
              </label>
              <input
                id="rf-designation"
                type="text"
                maxLength={120}
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                placeholder="e.g., Professor / Business Partner"
                className="np-input"
              />
            </div>

            {/* Organisation / Institution */}
            <div>
              <label htmlFor="rf-organisation" className="np-label">
                Organisation / Institution{' '}
                <span className="font-normal text-np-subtle">(Optional)</span>
              </label>
              <input
                id="rf-organisation"
                type="text"
                maxLength={160}
                value={organisation}
                onChange={(e) => setOrganisation(e.target.value)}
                placeholder="e.g., VIET"
                className="np-input"
              />
            </div>

            {/* Template */}
            <div className="sm:col-span-2">
              <label htmlFor="rf-template" className="np-label">
                Greeting Template
              </label>
              <select
                id="rf-template"
                value={templateId}
                onChange={(e) => setTemplateId(e.target.value)}
                className="np-input"
              >
                {TEMPLATE_OPTIONS.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Personalised Message */}
            <div className="sm:col-span-2">
              <label htmlFor="rf-message" className="np-label">
                Personalised Message{' '}
                <span className="font-normal text-np-subtle">
                  (Optional — leave blank to use default NewsPercent message)
                </span>
              </label>
              <textarea
                id="rf-message"
                rows={5}
                maxLength={2000}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write a personal note for this recipient…"
                className="np-input resize-y font-serif text-[15px] leading-relaxed"
              />
              <p className="mt-1 text-right text-[11px] text-np-subtle">
                {message.length} / 2000 characters
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-np-rule pt-4">
            <button type="button" onClick={onClose} className="np-btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={saving || uploading} className="np-btn-accent">
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Saving…</span>
                </>
              ) : (
                <span>{recipient ? 'Save Changes' : 'Create Greeting Link'}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
