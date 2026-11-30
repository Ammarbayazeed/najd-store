import React from 'react';
import { StoreSettings } from '../../types';
import toast from 'react-hot-toast';

interface BankAccountsBoxProps {
  settings: StoreSettings;
  selectedMethod?: string;
  onSelectMethod?: (method: string) => void;
  compact?: boolean;
}

export const BankAccountsBox: React.FC<BankAccountsBoxProps> = ({
  settings,
  selectedMethod = 'بن دول (صراف)',
  onSelectMethod,
  compact = false,
}) => {
  const accountHolder = settings.BankAccountName || settings.AlOmqiAccountName || 'عمار بايزيد / عطور نجد';

  const accounts = [
    {
      id: 'بن دول (صراف)',
      title: 'صراف بن دول',
      subtitle: 'حساب الصراف',
      accountNumber: settings.BinDowalExchangeNumber || '23198859',
      accountName: settings.BinDowalExchangeName || accountHolder,
      badge: 'بن دول',
      color: '#B45309',
    },
    {
      id: 'بن دول (بنك)',
      title: 'بنك بن دول',
      subtitle: 'حساب البنك',
      accountNumber: settings.BinDowalBankNumber || '275410',
      accountName: settings.BinDowalBankName || accountHolder,
      badge: 'بنك',
      color: '#0369A1',
    },
    {
      id: 'بن دول باي',
      title: 'بن دول باي (Pay)',
      subtitle: 'رقم المحفظة / الحساب',
      accountNumber: settings.BinDowalPayNumber || '779455834',
      accountName: settings.BinDowalPayName || accountHolder,
      badge: 'محفظة Pay',
      color: '#4338CA',
    },
    {
      id: 'العمقي',
      title: 'شركة العمقي للصرافة',
      subtitle: 'حساب العمقي',
      accountNumber: settings.AlOmqiAccountNumber || '254286366',
      accountName: settings.AlOmqiAccountName || accountHolder,
      badge: 'العمقي',
      color: '#047857',
    },
    {
      id: 'الكريمي (سعودي)',
      title: 'بنك الكريمي — سعودي',
      subtitle: 'حساب الريال السعودي',
      accountNumber: settings.AlKuraimiSaudiNumber || '3067939448',
      accountName: settings.AlKuraimiSaudiName || accountHolder,
      badge: 'ريال سعودي',
      color: '#15803D',
    },
    {
      id: 'الكريمي (يمني)',
      title: 'بنك الكريمي — يمني',
      subtitle: 'حساب الريال اليمني',
      accountNumber: settings.AlKuraimiYemeniNumber || '3068008866',
      accountName: settings.AlKuraimiYemeniName || accountHolder,
      badge: 'ريال يمني',
      color: '#0F766E',
    },
  ];

  const handleCopy = (num: string, title: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(num);
    toast.success(`تم نسخ رقم حساب ${title}: ${num}`);
  };

  return (
    <div className="bank-transfer-box" style={{ padding: compact ? '12px' : '16px', marginTop: '10px' }}>
      <div style={{ fontWeight: 800, color: 'var(--gold-dark)', marginBottom: '8px', fontSize: compact ? '13px' : '14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span>💳 اختر حساب التحويل البنكي للسداد:</span>
        <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600 }}>اضغط على الحساب لاختياره</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: compact ? '1fr' : 'repeat(auto-fit, minmax(240px, 1fr))', gap: '8px' }}>
        {accounts.map((acc) => {
          const isSelected = selectedMethod === acc.id;
          return (
            <div
              key={acc.id}
              onClick={() => onSelectMethod?.(acc.id)}
              style={{
                border: isSelected ? '2px solid var(--gold)' : '1px solid rgba(139,98,64,0.22)',
                background: isSelected ? '#FFF8F0' : '#FFFFFF',
                borderRadius: '10px',
                padding: compact ? '9px 10px' : '11px 12px',
                cursor: onSelectMethod ? 'pointer' : 'default',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
                transition: 'all 0.2s ease',
                boxShadow: isSelected ? '0 2px 8px rgba(139,98,64,0.18)' : 'none',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  {onSelectMethod && (
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={isSelected}
                      onChange={() => onSelectMethod(acc.id)}
                      style={{ accentColor: 'var(--gold)', cursor: 'pointer' }}
                    />
                  )}
                  <span style={{ fontWeight: 800, fontSize: compact ? '12.5px' : '13.5px', color: 'var(--gold-dark)' }}>
                    {acc.title}
                  </span>
                </div>
                <span
                  style={{
                    fontSize: '10px',
                    fontWeight: 800,
                    color: acc.color,
                    background: `${acc.color}15`,
                    padding: '2px 7px',
                    borderRadius: '999px',
                  }}
                >
                  {acc.badge}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#F7F2EC', padding: '5px 8px', borderRadius: '7px', gap: '6px' }}>
                <span
                  dir="ltr"
                  style={{
                    fontFamily: 'monospace',
                    fontWeight: 900,
                    fontSize: compact ? '13px' : '14px',
                    color: '#2C1E14',
                    letterSpacing: '0.5px',
                  }}
                >
                  {acc.accountNumber}
                </span>
                <button
                  type="button"
                  onClick={(e) => handleCopy(acc.accountNumber, acc.title, e)}
                  style={{
                    background: 'var(--gold)',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '6px',
                    padding: '3px 8px',
                    fontSize: '11px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '3px',
                  }}
                >
                  نسخ
                </button>
              </div>

              {acc.accountName && (
                <div style={{ fontSize: '10.5px', color: 'var(--text-muted)', textAlign: 'right' }}>
                  باسم: {acc.accountName}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
