import React from 'react';

interface WhatsAppButtonProps {
  phone?: string;
  message?: string;
}

export const WhatsAppButton: React.FC<WhatsAppButtonProps> = ({
  phone = '967737776994',
  message = 'مرحباً، أود الاستفسار عن عطور نجد',
}) => {
  const whatsappUrl = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="تواصل معنا عبر واتساب"
      className="whatsapp-floating-btn"
      style={{
        position: 'fixed',
        bottom: '24px',
        left: '24px',
        zIndex: 99,
        width: '56px',
        height: '56px',
        borderRadius: '50%',
        backgroundColor: '#25D366',
        color: '#FFFFFF',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 4px 18px rgba(37, 211, 102, 0.45)',
        transition: 'transform 0.25s ease, box-shadow 0.25s ease',
        textDecoration: 'none',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'scale(1.1)';
        e.currentTarget.style.boxShadow = '0 6px 24px rgba(37, 211, 102, 0.6)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'scale(1)';
        e.currentTarget.style.boxShadow = '0 4px 18px rgba(37, 211, 102, 0.45)';
      }}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        width="32"
        height="32"
        fill="currentColor"
      >
        <path d="M12.031 2C6.496 2 2 6.496 2 12.031c0 1.838.496 3.562 1.36 5.068L2.043 21.96l5.032-1.32a9.97 9.97 0 0 0 4.956 1.391h.004c5.535 0 10.031-4.496 10.031-10.031S17.566 2 12.031 2zm0 18.062a8.03 8.03 0 0 1-4.086-1.117l-.293-.174-3.037.797.811-2.961-.191-.305A8.006 8.006 0 0 1 4.03 12.03c0-4.414 3.587-8.031 8.001-8.031 4.414 0 8.031 3.617 8.031 8.031 0 4.414-3.617 8.032-8.031 8.032zm4.398-6.012c-.241-.121-1.426-.703-1.648-.783-.222-.081-.383-.121-.544.121-.161.242-.624.783-.765.945-.141.161-.282.181-.523.06-.241-.121-1.018-.375-1.939-1.196-.716-.639-1.2-1.428-1.341-1.67-.141-.242-.015-.373.106-.493.109-.108.241-.282.362-.423.121-.141.161-.242.241-.403.08-.161.04-.302-.02-.423-.06-.121-.544-1.31-.745-1.794-.196-.472-.395-.407-.544-.415l-.463-.008c-.161 0-.423.06-.644.302-.222.242-.845.826-.845 2.015s.865 2.337.986 2.499c.121.161 1.703 2.599 4.125 3.645.576.249 1.026.398 1.376.509.578.184 1.105.158 1.521.096.464-.069 1.426-.584 1.628-1.148.201-.564.201-1.048.141-1.148-.06-.1-.222-.161-.463-.282z" />
      </svg>
    </a>
  );
};
