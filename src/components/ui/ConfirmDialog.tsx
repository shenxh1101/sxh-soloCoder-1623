import Modal from './Modal';
import { cn } from '@/lib/utils';

type ConfirmDialogType = 'danger' | 'primary';

interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  type?: ConfirmDialogType;
}

const confirmButtonStyles: Record<ConfirmDialogType, string> = {
  danger:
    'bg-red-500 text-white hover:bg-red-600 shadow-lg shadow-red-500/30',
  primary:
    'bg-primary-500 text-white hover:bg-primary-600 shadow-lg shadow-primary-500/30',
};

export default function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = '确认',
  cancelText = '取消',
  type = 'primary',
}: ConfirmDialogProps) {
  const handleConfirm = () => {
    onConfirm();
    onClose();
  };

  const footer = (
    <>
      <button
        onClick={onClose}
        className="rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-dark-300 transition-colors hover:bg-white/10 hover:text-white"
      >
        {cancelText}
      </button>
      <button
        onClick={handleConfirm}
        className={cn(
          'rounded-lg px-4 py-2 text-sm font-medium transition-colors',
          confirmButtonStyles[type]
        )}
      >
        {confirmText}
      </button>
    </>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      footer={footer}
      size="sm"
    >
      <p className="text-sm text-dark-300">{message}</p>
    </Modal>
  );
}
