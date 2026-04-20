import { X, TrendingUp, TrendingDown, ArrowLeftRight, Clock, CheckCircle, XCircle } from 'lucide-react';
import { Transaction } from '../../lib/types';
import { formatCurrency, formatDate } from '../../lib/utils';
import { useLanguage } from '../../lib/i18n';

interface TransactionModalProps {
  tx: Transaction;
  onClose: () => void;
}

const statusColor: Record<string, string> = {
  pending: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
  completed: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
  failed: 'text-red-400 bg-red-500/10 border-red-500/20',
};

const typeBg: Record<string, string> = {
  deposit: 'bg-emerald-500/10',
  withdrawal: 'bg-red-500/10',
  transfer: 'bg-blue-500/10',
};

export default function TransactionModal({ tx, onClose }: TransactionModalProps) {
  const { t } = useLanguage();
  const isIn = tx.type === 'deposit';
  const recipientInfo = tx.recipient_info as Record<string, string>;

  const displayDate = tx.custom_date
    ? formatDate(tx.custom_date)
    : formatDate(tx.created_at);

  const statusIcon = {
    pending: <Clock size={20} className="text-amber-400" />,
    completed: <CheckCircle size={20} className="text-emerald-400" />,
    failed: <XCircle size={20} className="text-red-400" />,
  };

  const typeIcon = {
    deposit: <TrendingUp size={22} className="text-emerald-400" />,
    withdrawal: <TrendingDown size={22} className="text-red-400" />,
    transfer: <ArrowLeftRight size={22} className="text-blue-400" />,
  };

  const typeLabel: Record<string, string> = {
    deposit: t('tx.deposit'),
    withdrawal: t('tx.withdrawal'),
    transfer: t('tx.transfer'),
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-[#111215] border border-[#1e2128] rounded-2xl w-full max-w-md shadow-2xl">
        <div className="flex items-center justify-between p-6 border-b border-[#1e2128]">
          <p className="text-white font-semibold">{t('tx.details')}</p>
          <button onClick={onClose} className="w-8 h-8 rounded-lg bg-[#1a1b22] border border-[#1e2128] flex items-center justify-center text-[#6b7280] hover:text-white transition-colors">
            <X size={14} />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="text-center py-4">
            <div className={`w-14 h-14 rounded-full ${typeBg[tx.type] ?? 'bg-[#1a1b22]'} flex items-center justify-center mx-auto mb-3`}>
              {typeIcon[tx.type as keyof typeof typeIcon] ?? <ArrowLeftRight size={22} className="text-white" />}
            </div>
            <p className={`text-3xl font-bold ${tx.type === 'transfer' ? 'text-blue-400' : isIn ? 'text-emerald-400' : 'text-red-400'}`}>
              {tx.type !== 'transfer' && (isIn ? '+' : '-')}{formatCurrency(tx.amount, tx.currency)}
            </p>
            <div className={`inline-flex items-center gap-1.5 mt-2 px-3 py-1 rounded-full border text-xs font-medium ${statusColor[tx.status]}`}>
              {statusIcon[tx.status as keyof typeof statusIcon]}
              {tx.status.charAt(0).toUpperCase() + tx.status.slice(1)}
            </div>
          </div>

          <div className="bg-[#0e0f14] border border-[#1e2128] rounded-xl overflow-hidden divide-y divide-[#1e2128]">
            {[
              { label: t('tx.type'), value: typeLabel[tx.type] ?? tx.type },
              { label: t('tx.method'), value: tx.method?.replace(/_/g, ' ') },
              { label: 'Currency', value: tx.currency },
              { label: t('tx.date'), value: displayDate },
              ...(tx.description ? [{ label: t('tx.description'), value: tx.description }] : []),
              ...(recipientInfo?.destination ? [{ label: tx.type === 'withdrawal' ? t('tx.destination') : t('tx.reference'), value: recipientInfo.destination }] : []),
              ...(tx.admin_comment ? [{ label: 'Комментарий банка', value: tx.admin_comment }] : []),
            ].map(({ label, value }) => (
              <div key={label} className="flex items-start justify-between px-4 py-3">
                <span className="text-[#6b7280] text-xs uppercase tracking-wider">{label}</span>
                <span className="text-white text-sm font-medium text-right max-w-xs break-all">{value}</span>
              </div>
            ))}
          </div>

          {tx.status === 'failed' && tx.admin_comment && (
            <div className="flex items-start gap-3 px-4 py-3 bg-red-500/5 border border-red-500/20 rounded-xl">
              <XCircle size={16} className="text-red-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-red-400 text-xs font-medium mb-0.5">Причина отклонения</p>
                <p className="text-[#d1d5db] text-sm">{tx.admin_comment}</p>
              </div>
            </div>
          )}

          <div className="px-3 py-2 bg-[#1a1b22] rounded-lg">
            <p className="text-[#4b5563] text-xs font-mono">ID: {tx.id}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
