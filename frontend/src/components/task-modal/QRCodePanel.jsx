import { useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { QrCode, Copy, Download } from 'lucide-react';
import toast from 'react-hot-toast';
import { getTaskShareUrl } from '../../utils/shareTask';
import Button from '../ui/Button';

const QRCodePanel = ({ task, onClose }) => {
  const qrRef = useRef(null);
  const url = getTaskShareUrl(task._id);

  const copyQR = async () => {
    await navigator.clipboard.writeText(url);
    toast.success('Task link copied');
  };

  const downloadQR = () => {
    const svg = qrRef.current?.querySelector('svg');
    if (!svg) return;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const data = new XMLSerializer().serializeToString(svg);
    const img = new Image();
    const blob = new Blob([data], { type: 'image/svg+xml' });
    const urlObj = URL.createObjectURL(blob);

    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      const link = document.createElement('a');
      link.download = `${task.title.replace(/[^a-z0-9]/gi, '-')}-qr.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      URL.revokeObjectURL(urlObj);
    };
    img.src = urlObj;
  };

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-label="Task QR Code"
        className="relative bg-card rounded-[20px] border border-border shadow-modal p-6 max-w-sm w-full text-center"
      >
        <QrCode size={24} className="mx-auto text-primary mb-3" />
        <h3 className="text-lg font-semibold text-text mb-1">{task.title}</h3>
        <p className="text-xs text-text-secondary mb-4 truncate">{url}</p>

        <div ref={qrRef} className="inline-block p-4 bg-white rounded-xl border border-border mb-4">
          <QRCodeSVG value={url} size={180} level="M" includeMargin />
        </div>

        <div className="flex gap-2 justify-center">
          <Button variant="secondary" size="sm" icon={Copy} onClick={copyQR}>
            Copy Link
          </Button>
          <Button size="sm" icon={Download} onClick={downloadQR}>
            Download QR
          </Button>
        </div>
      </div>
    </div>
  );
};

export default QRCodePanel;
