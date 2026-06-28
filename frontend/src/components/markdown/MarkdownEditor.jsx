import { useRef, useState, useCallback } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  Bold,
  Italic,
  Heading2,
  ListChecks,
  Table,
  Code,
  Link,
  Image,
  Maximize2,
  Minimize2,
  Eye,
  EyeOff,
} from 'lucide-react';
import { TASK_LIMITS } from '../../constants/task';

const TOOLBAR = [
  { icon: Heading2, action: 'heading', label: 'Heading' },
  { icon: Bold, action: 'bold', label: 'Bold' },
  { icon: Italic, action: 'italic', label: 'Italic' },
  { icon: ListChecks, action: 'checkbox', label: 'Checkbox' },
  { icon: Table, action: 'table', label: 'Table' },
  { icon: Code, action: 'code', label: 'Code block' },
  { icon: Link, action: 'link', label: 'Link' },
  { icon: Image, action: 'image', label: 'Image' },
];

const insertAtCursor = (textarea, before, after = '', placeholder = '') => {
  const start = textarea.selectionStart;
  const end = textarea.selectionEnd;
  const selected = textarea.value.substring(start, end) || placeholder;
  const newValue =
    textarea.value.substring(0, start) + before + selected + after + textarea.value.substring(end);
  return { newValue, cursor: start + before.length + selected.length + after.length };
};

const MarkdownEditor = ({ value = '', onChange, onSave, maxLength = TASK_LIMITS.notesMax || 2000 }) => {
  const textareaRef = useRef(null);
  const [fullscreen, setFullscreen] = useState(false);
  const [showPreview, setShowPreview] = useState(true);

  const handleToolbar = useCallback(
    (action) => {
      const ta = textareaRef.current;
      if (!ta) return;

      const actions = {
        heading: () => insertAtCursor(ta, '## ', '', 'Heading'),
        bold: () => insertAtCursor(ta, '**', '**', 'bold text'),
        italic: () => insertAtCursor(ta, '*', '*', 'italic text'),
        checkbox: () => insertAtCursor(ta, '- [ ] ', '', 'task item'),
        table: () =>
          insertAtCursor(ta, '\n| Column | Column |\n|--------|--------|\n| ', ' | cell |\n', 'cell'),
        code: () => insertAtCursor(ta, '```\n', '\n```', 'code'),
        link: () => insertAtCursor(ta, '[', '](url)', 'link text'),
        image: () => insertAtCursor(ta, '![', '](image-url)', 'alt text'),
      };

      const result = actions[action]?.();
      if (result) {
        onChange(result.newValue);
        requestAnimationFrame(() => {
          ta.focus();
          ta.setSelectionRange(result.cursor, result.cursor);
        });
      }
    },
    [onChange]
  );

  const containerClass = fullscreen
    ? 'fixed inset-4 z-[80] bg-card rounded-[20px] border border-border shadow-modal flex flex-col'
    : 'flex flex-col rounded-xl border border-border overflow-hidden bg-background';

  return (
    <div className={containerClass}>
      <div className="flex items-center gap-1 px-2 py-2 border-b border-border bg-card flex-wrap">
        {TOOLBAR.map(({ icon: Icon, action, label }) => (
          <button
            key={action}
            type="button"
            onClick={() => handleToolbar(action)}
            className="p-2 rounded-lg hover:bg-background text-text-secondary hover:text-text transition-colors"
            aria-label={label}
            title={label}
          >
            <Icon size={16} />
          </button>
        ))}
        <div className="ml-auto flex items-center gap-1">
          <button
            type="button"
            onClick={() => setShowPreview((p) => !p)}
            className="p-2 rounded-lg hover:bg-background text-text-secondary"
            aria-label={showPreview ? 'Hide preview' : 'Show preview'}
          >
            {showPreview ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
          <button
            type="button"
            onClick={() => setFullscreen((f) => !f)}
            className="p-2 rounded-lg hover:bg-background text-text-secondary"
            aria-label={fullscreen ? 'Exit fullscreen' : 'Fullscreen'}
          >
            {fullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </button>
          {onSave && (
            <button
              type="button"
              onClick={onSave}
              className="px-3 py-1.5 text-xs font-medium rounded-lg bg-primary text-white hover:bg-primary/90"
            >
              Save
            </button>
          )}
        </div>
      </div>

      <div className={`flex flex-1 min-h-0 ${showPreview ? 'grid grid-cols-1 md:grid-cols-2' : ''}`}>
        <div className="flex flex-col min-h-[200px]">
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => onChange(e.target.value.slice(0, maxLength))}
            placeholder="Write notes in Markdown..."
            className="flex-1 w-full p-4 text-sm text-text bg-transparent resize-none outline-none font-mono leading-relaxed min-h-[200px]"
            aria-label="Markdown editor"
          />
          <div className="px-4 py-2 text-xs text-text-secondary text-right border-t border-border">
            {value.length}/{maxLength}
          </div>
        </div>

        {showPreview && (
          <div className="border-t md:border-t-0 md:border-l border-border p-4 overflow-y-auto prose prose-sm max-w-none min-h-[200px] bg-card">
            {value.trim() ? (
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{value}</ReactMarkdown>
            ) : (
              <p className="text-sm text-text-secondary italic">Preview will appear here...</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default MarkdownEditor;
