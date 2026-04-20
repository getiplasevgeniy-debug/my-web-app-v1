import { useState, useEffect } from 'react';
import { X, CreditCard, Package, CheckCircle, Truck, Clock, Copy, Check } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { Profile, PhysicalCardOrder } from '../../lib/types';

interface PhysicalCardModalProps {
  profile: Profile;
  existingOrder: PhysicalCardOrder | null;
  onClose: () => void;
}

export default function PhysicalCardModal({ profile, existingOrder, onClose }: PhysicalCardModalProps) {
  const [step, setStep] = useState<'info' | 'form' | 'payment' | 'success'>('info');
  const [loading, setLoading] = useState(false);
  const [usdtAddress, setUsdtAddress] = useState('');
  const [copied, setCopied] = useState(false);

  const [recipientName, setRecipientName] = useState(
    `${profile.first_name || ''} ${profile.last_name || ''}`.trim()
  );
  const [address, setAddress] = useState(profile.address || '');
  const [city, setCity] = useState(profile.city || '');
  const [country, setCountry] = useState(profile.country || '');
  const [postalCode, setPostalCode] = useState(profile.postal_code || '');
  const [phone, setPhone] = useState(profile.phone || '');

  useEffect(() => {
    supabase.from('app_settings').select('value').eq('key', 'usdt_payment_address').maybeSingle()
      .then(({ data }) => { if (data) setUsdtAddress(data.value); });
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await supabase.from('physical_card_orders').insert({
      user_id: profile.id,
      recipient_name: recipientName,
      delivery_address: address,
      delivery_city: city,
      delivery_country: country,
      delivery_postal_code: postalCode,
      delivery_phone: phone,
    });
    setStep('payment');
    setLoading(false);
  }

  function copyAddress() {
    navigator.clipboard.writeText(usdtAddress).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  const statusConfig: Record<string, { icon: React.ReactNode; colorClass: string; label: string; desc: string }> = {
    pending: {
      icon: <Clock size={28} className="text-amber-400" />,
      colorClass: 'border-amber-500/20 bg-amber-500/5',
      label: 'Order Pending',
      desc: 'Your order has been submitted and is awaiting processing by our team.',
    },
    approved: {
      icon: <CheckCircle size={28} className="text-emerald-400" />,
      colorClass: 'border-emerald-500/20 bg-emerald-500/5',
      label: 'Order Approved',
      desc: 'Your physical card has been approved and is being prepared for shipment.',
    },
    shipped: {
      icon: <Truck size={28} className="text-blue-400" />,
      colorClass: 'border-blue-500/20 bg-blue-500/5',
      label: 'Card Shipped',
      desc: 'Your physical card is on its way. Estimated delivery: 14 business days.',
    },
    rejected: {
      icon: <X size={28} className="text-red-400" />,
      colorClass: 'border-red-500/20 bg-red-500/5',
      label: 'Order Rejected',
      desc: 'Your order was not approved. Please contact support for more information.',
    },
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-[#111215] border border-[#1e2128] rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-[#1e2128]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#C9A84C] to-[#8B6914] flex items-center justify-center">
              <CreditCard size={16} className="text-black" />
            </div>
            <div>
              <p className="text-white font-semibold text-sm">Physical Card</p>
              <p className="text-[#6b7280] text-xs">Issuance Fee: 50 USDT</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg bg-[#1a1b22] border border-[#1e2128] flex items-center justify-center text-[#6b7280] hover:text-white transition-colors">
            <X size={14} />
          </button>
        </div>

        <div className="p-6">
          {/* Existing order status */}
          {existingOrder && step === 'info' && (
            <div className={`p-5 border rounded-xl mb-5 ${statusConfig[existingOrder.status]?.colorClass}`}>
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-full bg-white/5 flex items-center justify-center shrink-0">
                  {statusConfig[existingOrder.status]?.icon}
                </div>
                <div>
                  <p className="text-white font-semibold text-sm">{statusConfig[existingOrder.status]?.label}</p>
                  <p className="text-[#6b7280] text-xs mt-1 leading-relaxed">{statusConfig[existingOrder.status]?.desc}</p>
                  {existingOrder.tracking_number && (
                    <div className="mt-2 px-3 py-1.5 bg-[#0e0f14] rounded-lg border border-[#1e2128]">
                      <p className="text-[#9ca3af] text-xs">Tracking: <span className="text-white font-mono">{existingOrder.tracking_number}</span></p>
                    </div>
                  )}
                  <p className="text-[#4b5563] text-xs mt-2">
                    Ordered: {new Date(existingOrder.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Info step */}
          {step === 'info' && !existingOrder && (
            <div className="space-y-5">
              <div className="space-y-3">
                {[
                  { icon: <CreditCard size={16} className="text-[#C9A84C]" />, title: 'Premium Physical Card', desc: 'Metal Visa card with your name embossed' },
                  { icon: <Package size={16} className="text-[#C9A84C]" />, title: 'Worldwide Delivery', desc: 'Delivered to any address in 14 business days' },
                  { icon: <CheckCircle size={16} className="text-emerald-400" />, title: 'One-time Fee', desc: '50 USDT issuance fee — no monthly charges' },
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-3 p-4 bg-[#0e0f14] rounded-xl border border-[#1e2128]">
                    <div className="mt-0.5">{item.icon}</div>
                    <div>
                      <p className="text-white text-sm font-medium">{item.title}</p>
                      <p className="text-[#6b7280] text-xs mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="p-4 bg-[#C9A84C]/5 border border-[#C9A84C]/20 rounded-xl flex items-center justify-between">
                <span className="text-[#9ca3af] text-sm">Issuance Fee</span>
                <span className="text-[#C9A84C] font-bold text-lg">50 USDT</span>
              </div>
              <button onClick={() => setStep('form')}
                className="w-full bg-gradient-to-r from-[#C9A84C] to-[#8B6914] text-black font-semibold py-3 rounded-xl hover:opacity-90 transition-opacity">
                Order Physical Card
              </button>
            </div>
          )}

          {/* Delivery form */}
          {step === 'form' && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <p className="text-[#6b7280] text-sm">Your details have been pre-filled from your profile. Please verify they are correct.</p>
              <div>
                <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-1.5">Recipient Name</label>
                <input type="text" value={recipientName} onChange={e => setRecipientName(e.target.value)} required
                  className="w-full bg-[#0e0f14] border border-[#1e2128] rounded-xl px-4 py-2.5 text-white text-sm placeholder-[#4b5563] focus:outline-none focus:border-[#C9A84C]/50 transition-colors" />
              </div>
              <div>
                <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-1.5">Delivery Address</label>
                <input type="text" value={address} onChange={e => setAddress(e.target.value)} required
                  placeholder="Street address, apartment..."
                  className="w-full bg-[#0e0f14] border border-[#1e2128] rounded-xl px-4 py-2.5 text-white text-sm placeholder-[#4b5563] focus:outline-none focus:border-[#C9A84C]/50 transition-colors" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-1.5">City</label>
                  <input type="text" value={city} onChange={e => setCity(e.target.value)} required
                    className="w-full bg-[#0e0f14] border border-[#1e2128] rounded-xl px-4 py-2.5 text-white text-sm placeholder-[#4b5563] focus:outline-none focus:border-[#C9A84C]/50 transition-colors" />
                </div>
                <div>
                  <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-1.5">Postal Code</label>
                  <input type="text" value={postalCode} onChange={e => setPostalCode(e.target.value)} required
                    className="w-full bg-[#0e0f14] border border-[#1e2128] rounded-xl px-4 py-2.5 text-white text-sm placeholder-[#4b5563] focus:outline-none focus:border-[#C9A84C]/50 transition-colors" />
                </div>
              </div>
              <div>
                <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-1.5">Country</label>
                <input type="text" value={country} onChange={e => setCountry(e.target.value)} required
                  className="w-full bg-[#0e0f14] border border-[#1e2128] rounded-xl px-4 py-2.5 text-white text-sm placeholder-[#4b5563] focus:outline-none focus:border-[#C9A84C]/50 transition-colors" />
              </div>
              <div>
                <label className="block text-[#9ca3af] text-xs uppercase tracking-wider mb-1.5">Phone Number</label>
                <input type="tel" value={phone} onChange={e => setPhone(e.target.value)} required
                  placeholder="+1 234 567 8900"
                  className="w-full bg-[#0e0f14] border border-[#1e2128] rounded-xl px-4 py-2.5 text-white text-sm placeholder-[#4b5563] focus:outline-none focus:border-[#C9A84C]/50 transition-colors" />
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setStep('info')}
                  className="flex-1 py-3 rounded-xl border border-[#1e2128] text-[#6b7280] hover:text-white transition-all text-sm">
                  Back
                </button>
                <button type="submit" disabled={loading}
                  className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#C9A84C] to-[#8B6914] text-black font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-50">
                  {loading ? 'Submitting...' : 'Continue to Payment'}
                </button>
              </div>
            </form>
          )}

          {/* Payment step */}
          {step === 'payment' && (
            <div className="space-y-5">
              <div className="text-center">
                <div className="w-14 h-14 bg-[#C9A84C]/10 border border-[#C9A84C]/20 rounded-full flex items-center justify-center mx-auto mb-3">
                  <CreditCard size={24} className="text-[#C9A84C]" />
                </div>
                <p className="text-white font-semibold text-lg">Pay Issuance Fee</p>
                <p className="text-[#6b7280] text-sm mt-1">Send exactly <span className="text-[#C9A84C] font-semibold">50 USDT</span> (TRC-20) to activate your order</p>
              </div>

              <div className="p-4 bg-[#0e0f14] border border-[#1e2128] rounded-xl space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[#6b7280] text-xs uppercase tracking-wider">Network</span>
                  <span className="text-white text-xs font-semibold px-2 py-0.5 bg-red-500/10 border border-red-500/20 rounded text-red-400">TRC-20 (TRON)</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#6b7280] text-xs uppercase tracking-wider">Amount</span>
                  <span className="text-[#C9A84C] font-bold">50 USDT</span>
                </div>
                <div className="pt-2 border-t border-[#1e2128]">
                  <p className="text-[#6b7280] text-xs uppercase tracking-wider mb-2">Payment Address</p>
                  <div className="flex items-center gap-2">
                    <p className="flex-1 text-white font-mono text-xs break-all bg-[#09090b] border border-[#1e2128] rounded-lg px-3 py-2">
                      {usdtAddress || 'Loading...'}
                    </p>
                    <button onClick={copyAddress}
                      className="w-9 h-9 shrink-0 rounded-lg bg-[#C9A84C]/10 border border-[#C9A84C]/20 flex items-center justify-center text-[#C9A84C] hover:bg-[#C9A84C]/20 transition-colors">
                      {copied ? <Check size={14} /> : <Copy size={14} />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-amber-500/5 border border-amber-500/20 rounded-xl flex items-start gap-2">
                <Clock size={14} className="text-amber-400 mt-0.5 shrink-0" />
                <p className="text-amber-400/80 text-xs leading-relaxed">
                  After payment, send confirmation to our support team. Your order will be activated within 24 hours of payment verification.
                </p>
              </div>

              <div className="p-4 bg-[#0e0f14] border border-[#1e2128] rounded-xl text-left space-y-1.5">
                <p className="text-[#6b7280] text-xs uppercase tracking-wider">Delivery To</p>
                <p className="text-white text-sm font-medium">{recipientName}</p>
                <p className="text-[#9ca3af] text-xs">{address}, {city}, {country} {postalCode}</p>
              </div>

              <button onClick={() => setStep('success')}
                className="w-full bg-gradient-to-r from-[#C9A84C] to-[#8B6914] text-black font-semibold py-3 rounded-xl hover:opacity-90 transition-opacity">
                I've Made the Payment
              </button>
            </div>
          )}

          {/* Success */}
          {step === 'success' && (
            <div className="text-center py-4 space-y-4">
              <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/20 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle size={32} className="text-emerald-400" />
              </div>
              <div>
                <p className="text-white font-semibold text-lg">Order Placed!</p>
                <p className="text-[#6b7280] text-sm mt-2 leading-relaxed">
                  Your physical card order has been submitted. Once your payment is verified, the card will be delivered within 14 business days.
                </p>
              </div>
              <div className="p-4 bg-[#0e0f14] border border-[#1e2128] rounded-xl text-left space-y-2">
                <p className="text-[#6b7280] text-xs uppercase tracking-wider">Delivery Details</p>
                <p className="text-white text-sm">{recipientName}</p>
                <p className="text-[#9ca3af] text-xs">{address}, {city}, {country} {postalCode}</p>
              </div>
              <button onClick={onClose}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-[#C9A84C] to-[#8B6914] text-black font-semibold text-sm hover:opacity-90 transition-opacity">
                Done
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
