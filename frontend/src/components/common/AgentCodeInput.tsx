import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';

interface AgentCodeInputProps {
  value: string;
  onChange: (code: string) => void;
  compact?: boolean;
  disabled?: boolean;
  lockedAgentName?: string | null;
}

export const AgentCodeInput: React.FC<AgentCodeInputProps> = ({
  value,
  onChange,
  compact = false,
  disabled = false,
  lockedAgentName = null,
}) => {
  const [agentName, setAgentName] = useState<string | null>(lockedAgentName);
  const [invalid, setInvalid] = useState(false);

  useEffect(() => {
    if (lockedAgentName) {
      setAgentName(lockedAgentName);
      return;
    }
    const code = value.trim();
    if (!code) {
      setAgentName(null);
      setInvalid(false);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const res = await api.get(`/agents/verify/${encodeURIComponent(code)}`);
        if (res.data?.valid) {
          setAgentName(res.data.agentName);
          setInvalid(false);
        } else {
          setAgentName(null);
          setInvalid(true);
        }
      } catch {
        setAgentName(null);
        setInvalid(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [value, lockedAgentName]);

  return (
    <div className="form-group" style={{ marginBottom: compact ? '10px' : '14px' }}>
      <label style={{ fontSize: compact ? '12px' : '13px', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span>👤 يوزر / كود المندوب {disabled ? '(مثبّت تلقائياً)' : '(اختياري)'}</span>
        {disabled && (
          <span style={{ fontSize: '11px', color: 'var(--gold-dark)', fontWeight: 800, background: 'rgba(139,98,64,0.1)', padding: '2px 8px', borderRadius: '4px' }}>
            🔒 تم التثبيت عبر رابط المندوب
          </span>
        )}
      </label>
      <input
        type="text"
        placeholder="أدخل يوزر أو كود المندوب (مثال: NAJD10)"
        value={value}
        onChange={(e) => !disabled && onChange(e.target.value)}
        disabled={disabled}
        readOnly={disabled}
        style={{
          fontWeight: 700,
          backgroundColor: disabled ? '#f5f0eb' : '#fff',
          cursor: disabled ? 'not-allowed' : 'text',
          border: disabled ? '1.5px solid var(--gold)' : undefined,
          color: disabled ? 'var(--gold-dark)' : undefined,
        }}
      />
      {(agentName || lockedAgentName) && (
        <div style={{ color: 'var(--success)', fontSize: '11px', marginTop: '4px', fontWeight: 700 }}>
          ✓ المندوب المعتمد: {agentName || lockedAgentName} {disabled ? '(مُقفل مع هذا الطلب)' : '(سيُضاف تلقائياً عند تأكيد الطلب)'}
        </div>
      )}
      {!disabled && invalid && value.trim() && (
        <div style={{ color: 'var(--gold-dark)', fontSize: '11px', marginTop: '4px', fontWeight: 600 }}>
          ℹ️ سيتم تسجيل يوزر المندوب «{value.trim()}» مع الطلب عند التأكيد
        </div>
      )}
    </div>
  );
};
