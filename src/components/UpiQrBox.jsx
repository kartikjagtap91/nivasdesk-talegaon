import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Copy, Smartphone } from 'lucide-react';
import { buildUpiUri, formatINR } from '../utils';

export default function UpiQrBox({ upiId, payeeName, amount, note, onNotify }) {
  const [qrSvg, setQrSvg] = useState('');
  const upiUri = buildUpiUri(upiId, payeeName, amount, note);

  useEffect(() => {
    let active = true;
    QRCode.toString(upiUri, { type: 'svg', margin: 2, width: 210 })
      .then((svg) => {
        if (active) setQrSvg(svg);
      })
      .catch(() => {
        if (active) setQrSvg('');
      });
    return () => {
      active = false;
    };
  }, [upiUri]);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: 16,
        border: '1px solid #e2e8f0',
        borderRadius: 12,
        background: '#f8fafc',
        textAlign: 'center'
      }}
    >
      <div style={{ fontSize: 12, fontWeight: 700, color: '#1d4ed8', marginBottom: 8 }}>
        SCAN WITH GPAY / PHONEPE / PAYTM / BHIM
      </div>

      {qrSvg ? (
        <div
          style={{
            background: '#ffffff',
            padding: 10,
            borderRadius: 10,
            border: '1px solid #cbd5e1',
            lineHeight: 0
          }}
          dangerouslySetInnerHTML={{ __html: qrSvg }}
        />
      ) : (
        <div style={{ width: 210, height: 210, display: 'grid', placeItems: 'center' }}>
          Generating QR...
        </div>
      )}

      <div style={{ fontSize: 20, fontWeight: 800, marginTop: 10 }}>{formatINR(amount)}</div>
      <div style={{ fontSize: 12, color: '#64748b', marginBottom: 10 }}>{note}</div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => {
            navigator.clipboard?.writeText(upiId);
            if (onNotify) onNotify(`Copied UPI ID: ${upiId}`);
          }}
        >
          <Copy size={13} /> {upiId}
        </button>
        <a
          href={upiUri}
          className="btn btn-primary btn-sm"
          style={{ textDecoration: 'none' }}
        >
          <Smartphone size={13} /> Open UPI App
        </a>
      </div>
    </div>
  );
}
