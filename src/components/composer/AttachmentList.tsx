import { Code2, FileSpreadsheet, FileText, Image as ImageIcon, X } from 'lucide-react';
import type { Attachment } from '@/types';
import { formatFileSize } from '@/utils';

interface AttachmentListProps {
  attachments: Attachment[];
  onRemove?: (id: string) => void;
  readonly?: boolean;
}

function getAttachmentIcon(kind: Attachment['kind']) {
  switch (kind) {
    case 'image':
      return ImageIcon;
    case 'code':
      return Code2;
    case 'data':
      return FileSpreadsheet;
    default:
      return FileText;
  }
}

export function AttachmentList({
  attachments,
  onRemove,
  readonly = false,
}: AttachmentListProps) {
  if (attachments.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2">
      {attachments.map((att) => {
        const Icon = getAttachmentIcon(att.kind);
        return (
          <div
            key={att.id}
            className="group relative flex items-center gap-2.5 rounded-xl bg-[#F8FCFF] dark:bg-[#16222D] border border-[#DCEBF2] dark:border-[#1F2F3E] px-2.5 py-1.5 max-w-[230px]"
          >
            {att.kind === 'image' && att.previewUrl ? (
              <img
                src={att.previewUrl}
                alt={att.name}
                className="w-8 h-8 rounded-lg object-cover border border-[#DCEBF2] dark:border-[#1F2F3E] shrink-0"
              />
            ) : (
              <div className="w-8 h-8 rounded-lg bg-[#B4EAFD]/55 dark:bg-[#91E0FC]/15 text-[#111827] dark:text-[#91E0FC] flex items-center justify-center shrink-0">
                <Icon className="w-4 h-4" />
              </div>
            )}

            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-[#111827] dark:text-[#F1F5F9] truncate">
                {att.name}
              </p>
              <p className="text-[10px] text-[#64748B] dark:text-[#94A3B8]">
                {formatFileSize(att.size)}
              </p>
            </div>

            {!readonly && onRemove && (
              <button
                type="button"
                onClick={() => onRemove(att.id)}
                className="p-1 rounded-md text-[#64748B] hover:text-[#111827] dark:hover:text-[#F1F5F9] hover:bg-white dark:hover:bg-[#1C2A37] cursor-pointer"
                aria-label={`Quitar ${att.name}`}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
