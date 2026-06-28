import { useState } from 'react';
import {
  Link as LinkIcon,
  FileText,
  Image,
  ExternalLink,
  Trash2,
  Download,
  Plus,
} from 'lucide-react';
import Button from '../../ui/Button';

const TYPE_ICONS = {
  link: LinkIcon,
  document: FileText,
  image: Image,
  reference: ExternalLink,
};

const TYPE_OPTIONS = [
  { value: 'link', label: 'Link' },
  { value: 'document', label: 'Document' },
  { value: 'image', label: 'Image' },
  { value: 'reference', label: 'Reference URL' },
];

const AttachmentManager = ({ task, onSave }) => {
  const [attachments, setAttachments] = useState(task.attachments || []);
  const [form, setForm] = useState({ type: 'link', name: '', url: '' });
  const [showForm, setShowForm] = useState(false);

  const persist = async (next) => {
    setAttachments(next);
    await onSave({ attachments: next });
  };

  const addAttachment = async () => {
    if (!form.name.trim() || !form.url.trim()) return;
    const next = [
      ...attachments,
      { type: form.type, name: form.name.trim(), url: form.url.trim(), mimeType: '' },
    ];
    await persist(next);
    setForm({ type: 'link', name: '', url: '' });
    setShowForm(false);
  };

  const remove = async (index) => {
    await persist(attachments.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-4">
      {attachments.length === 0 && !showForm && (
        <p className="text-sm text-text-secondary text-center py-6">
          No attachments yet. Add links, documents, or images.
        </p>
      )}

      <div className="space-y-2">
        {attachments.map((att, index) => {
          const Icon = TYPE_ICONS[att.type] || LinkIcon;
          const isImage = att.type === 'image' || /\.(jpg|jpeg|png|gif|webp)$/i.test(att.url);

          return (
            <div
              key={att._id || index}
              className="flex items-center gap-3 p-3 rounded-xl bg-background border border-border group"
            >
              <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center shrink-0">
                {isImage ? (
                  <img src={att.url} alt="" className="w-10 h-10 rounded-lg object-cover" />
                ) : (
                  <Icon size={18} className="text-primary" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-text truncate">{att.name}</p>
                <p className="text-xs text-text-secondary truncate">{att.url}</p>
              </div>
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <a
                  href={att.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-lg hover:bg-card text-text-secondary"
                  aria-label="Open attachment"
                >
                  <ExternalLink size={14} />
                </a>
                <a
                  href={att.url}
                  download
                  className="p-2 rounded-lg hover:bg-card text-text-secondary"
                  aria-label="Download attachment"
                >
                  <Download size={14} />
                </a>
                <button
                  type="button"
                  onClick={() => remove(index)}
                  className="p-2 rounded-lg hover:bg-red-50 text-danger"
                  aria-label="Delete attachment"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {showForm ? (
        <div className="p-4 rounded-xl border border-border bg-background space-y-3">
          <select
            value={form.type}
            onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
            className="w-full px-3 py-2 text-sm rounded-xl border border-border"
          >
            {TYPE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Name"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            className="w-full px-3 py-2 text-sm rounded-xl border border-border"
          />
          <input
            type="url"
            placeholder="URL"
            value={form.url}
            onChange={(e) => setForm((f) => ({ ...f, url: e.target.value }))}
            className="w-full px-3 py-2 text-sm rounded-xl border border-border"
          />
          <div className="flex gap-2">
            <Button type="button" onClick={addAttachment}>
              Add
            </Button>
            <Button type="button" variant="secondary" onClick={() => setShowForm(false)}>
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <Button type="button" icon={Plus} variant="secondary" onClick={() => setShowForm(true)}>
          Add Attachment
        </Button>
      )}
    </div>
  );
};

export default AttachmentManager;
