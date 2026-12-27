import { Modal } from './Modal';

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Confirm',
  danger = true,
}: ConfirmDialogProps) {
  return (
    <Modal open={open} onClose={onClose} title={title} maxWidthClass="max-w-sm">
      <p className="text-sm leading-relaxed text-[#858980]">{message}</p>
      <div className="mt-5 flex items-center justify-end gap-2">
        <button
          onClick={onClose}
          className="rounded-xl border border-[#EAEAE4] bg-white px-4 py-2 text-sm font-medium text-[#252824] transition hover:bg-[#F8F7F3]"
        >
          Cancel
        </button>
        <button
          onClick={() => {
            onConfirm();
            onClose();
          }}
          className={`rounded-xl px-4 py-2 text-sm font-medium text-white transition ${
            danger ? 'bg-red-700 hover:bg-red-800' : 'bg-[#244C3B] hover:bg-[#2E614B]'
          }`}
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
