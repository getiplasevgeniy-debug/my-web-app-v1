import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Bell, X, CheckCheck, MessageSquare } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { Notification } from '../../lib/types';

interface NotificationsPanelProps {
  userId: string;
}

export default function NotificationsPanel({ userId }: NotificationsPanelProps) {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [selectedNotification, setSelectedNotification] = useState<Notification | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter(n => !n.is_read).length;

  useEffect(() => {
    loadNotifications();

    const channel = supabase
      .channel(`notifications:${userId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'notifications',
        filter: `user_id=eq.${userId}`,
      }, payload => {
        setNotifications(prev => [payload.new as Notification, ...prev]);
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [userId]);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  async function loadNotifications() {
    const { data } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(30);
    if (data) setNotifications(data);
  }

  async function markAllRead() {
    const unreadIds = notifications.filter(n => !n.is_read).map(n => n.id);
    if (!unreadIds.length) return;
    await supabase.from('notifications').update({ is_read: true }).in('id', unreadIds);
    setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
  }

  async function markRead(id: string) {
    await supabase.from('notifications').update({ is_read: true }).eq('id', id);
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
  }

  async function openNotification(n: Notification) {
    setSelectedNotification(n);
    setOpen(false);
    if (!n.is_read) {
      await markRead(n.id);
    }
  }

  function formatTime(dateStr: string) {
    const d = new Date(dateStr);
    const now = new Date();
    const diff = Math.floor((now.getTime() - d.getTime()) / 1000);
    if (diff < 60) return 'только что';
    if (diff < 3600) return `${Math.floor(diff / 60)} мин назад`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} ч назад`;
    return d.toLocaleDateString('ru-RU');
  }

  return (
    <>
      <div className="relative" ref={panelRef}>
        <button
          onClick={() => setOpen(prev => !prev)}
          className="relative w-9 h-9 rounded-xl bg-[#1a1b22] border border-[#1e2128] flex items-center justify-center text-[#9ca3af] hover:text-white hover:border-[#2e3038] transition-all"
        >
          <Bell size={16} />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center leading-none animate-pulse">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>

        {open && (
          <div className="absolute right-0 top-full mt-2 w-80 bg-[#111215] border border-[#1e2128] rounded-2xl shadow-2xl z-50 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-[#1e2128]">
              <div className="flex items-center gap-2">
                <Bell size={14} className="text-[#C9A84C]" />
                <span className="text-white text-sm font-semibold">Уведомления</span>
                {unreadCount > 0 && (
                  <span className="w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <button onClick={markAllRead} className="text-[#6b7280] hover:text-[#C9A84C] transition-colors" title="Отметить все как прочитанные">
                    <CheckCheck size={14} />
                  </button>
                )}
                <button onClick={() => setOpen(false)} className="text-[#6b7280] hover:text-white transition-colors">
                  <X size={14} />
                </button>
              </div>
            </div>

            <div className="max-h-96 overflow-y-auto divide-y divide-[#1e2128]">
              {notifications.length === 0 ? (
                <div className="py-10 text-center">
                  <Bell size={24} className="text-[#2e3038] mx-auto mb-2" />
                  <p className="text-[#4b5563] text-sm">Нет уведомлений</p>
                </div>
              ) : (
                notifications.map(n => (
                  <button
                    key={n.id}
                    onClick={() => openNotification(n)}
                    className={`w-full text-left px-4 py-3 hover:bg-[#0e0f14] transition-colors ${!n.is_read ? 'bg-[#C9A84C]/5' : ''}`}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${n.is_read ? 'bg-[#2e3038]' : 'bg-[#C9A84C]'}`} />
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-medium truncate ${n.is_read ? 'text-[#9ca3af]' : 'text-white'}`}>{n.title}</p>
                        <p className="text-[#6b7280] text-xs mt-0.5 leading-relaxed line-clamp-2">{n.message}</p>
                        <p className="text-[#4b5563] text-xs mt-1">{formatTime(n.created_at)}</p>
                      </div>
                      {!n.is_read && (
                        <div className="w-1.5 h-1.5 rounded-full bg-[#C9A84C] mt-2 shrink-0" />
                      )}
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {selectedNotification && createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setSelectedNotification(null)}
          />
          <div className="relative bg-[#111215] border border-[#1e2128] rounded-2xl w-full max-w-md p-6 shadow-2xl">
            <div className="flex items-start gap-3 mb-5">
              <div className="w-10 h-10 rounded-xl bg-[#C9A84C]/10 border border-[#C9A84C]/20 flex items-center justify-center shrink-0">
                <MessageSquare size={18} className="text-[#C9A84C]" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-white font-semibold text-base">{selectedNotification.title}</h3>
                <p className="text-[#4b5563] text-xs mt-0.5">{formatTime(selectedNotification.created_at)}</p>
              </div>
              <button
                onClick={() => setSelectedNotification(null)}
                className="w-7 h-7 rounded-lg bg-[#1a1b22] border border-[#1e2128] flex items-center justify-center text-[#6b7280] hover:text-white transition-colors shrink-0"
              >
                <X size={14} />
              </button>
            </div>

            <div className="p-4 bg-[#0e0f14] border border-[#1e2128] rounded-xl">
              <p className="text-[#d1d5db] text-sm leading-relaxed whitespace-pre-wrap">{selectedNotification.message}</p>
            </div>

            <button
              onClick={() => setSelectedNotification(null)}
              className="w-full mt-4 py-3 rounded-xl bg-gradient-to-r from-[#C9A84C] to-[#8B6914] text-black font-semibold text-sm hover:opacity-90 transition-opacity"
            >
              Закрыть
            </button>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
