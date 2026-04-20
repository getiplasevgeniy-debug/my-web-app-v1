import { useState, useEffect, ReactNode } from 'react';
import { Mail, X, Copy, Check } from 'lucide-react';

const SUPPORT_EMAIL = 'support@chainnord.com';
const GMAIL_DEEP_LINK = `googlegmail://co?to=${SUPPORT_EMAIL}`;
const GMAIL_WEB_URL = `https://mail.google.com/mail/?view=cm&fs=1&to=${SUPPORT_EMAIL}`;
const MAILTO_URL = `mailto:${SUPPORT_EMAIL}`;

interface ContactEmailButtonProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}

interface ToastProps {
  onClose: () => void;
}

function EmailToast({ onClose }: ToastProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const timer = setTimeout(onClose, 8000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const handleCopy = () => {
    navigator.clipboard.writeText(SUPPORT_EMAIL).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="fixed bottom-6 right-6 z-[9999] flex items-start gap-3 bg-[#16181d] border border-[#2e3038] rounded-2xl p-4 shadow-2xl max-w-xs">
      <div className="flex-shrink-0 w-9 h-9 rounded-xl bg-[#C9A84C]/10 border border-[#C9A84C]/30 flex items-center justify-center">
        <Mail size={16} className="text-[#C9A84C]" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-white text-sm font-semibold mb-1">Contact Support</p>
        <p className="text-[#9ca3af] text-xs mb-2 leading-relaxed">Write us at:</p>
        <div className="flex items-center gap-2">
          <span className="text-[#C9A84C] text-xs font-mono truncate">{SUPPORT_EMAIL}</span>
          <button
            onClick={handleCopy}
            className="flex-shrink-0 p-1 rounded-lg hover:bg-[#C9A84C]/10 text-[#9ca3af] hover:text-[#C9A84C] transition-colors"
            title="Copy email"
          >
            {copied ? <Check size={12} className="text-green-400" /> : <Copy size={12} />}
          </button>
        </div>
      </div>
      <button
        onClick={onClose}
        className="flex-shrink-0 p-1 rounded-lg text-[#9ca3af] hover:text-white hover:bg-[#2e3038] transition-colors"
      >
        <X size={14} />
      </button>
    </div>
  );
}

function isIOS(): boolean {
  return /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as unknown as Record<string, unknown>).MSStream;
}

function isAndroid(): boolean {
  return /Android/.test(navigator.userAgent);
}

export function openContactEmail(setShowToast: (v: boolean) => void) {
  if (isIOS() || isAndroid()) {
    let appOpened = false;

    const onBlur = () => {
      appOpened = true;
    };

    window.addEventListener('blur', onBlur, { once: true });

    window.location.href = GMAIL_DEEP_LINK;

    setTimeout(() => {
      window.removeEventListener('blur', onBlur);
      if (!appOpened) {
        window.location.href = MAILTO_URL;
      }
    }, 1500);

    return;
  }

  window.open(GMAIL_WEB_URL, '_blank', 'noopener,noreferrer');
}

export function useContactEmail() {
  const [showToast, setShowToast] = useState(false);

  const handleContact = () => {
    openContactEmail(setShowToast);
  };

  const ToastComponent = showToast ? (
    <EmailToast onClose={() => setShowToast(false)} />
  ) : null;

  return { handleContact, ToastComponent };
}

export default function ContactEmailButton({ children, className, onClick }: ContactEmailButtonProps) {
  const [showToast, setShowToast] = useState(false);

  const handleClick = () => {
    onClick?.();
    openContactEmail(setShowToast);
  };

  return (
    <>
      <button onClick={handleClick} className={className}>
        {children}
      </button>
      {showToast && <EmailToast onClose={() => setShowToast(false)} />}
    </>
  );
}
