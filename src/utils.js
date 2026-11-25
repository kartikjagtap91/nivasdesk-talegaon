export function formatINR(value) {
  const num = Number(value || 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(num);
}

export function exportToCsv(filename, rows) {
  if (!rows || rows.length === 0) return;
  const headers = Object.keys(rows[0]);
  const escape = (val) => {
    const str = String(val ?? '');
    return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
  };
  const csv = [
    headers.join(','),
    ...rows.map((r) => headers.map((h) => escape(r[h])).join(','))
  ].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function buildWhatsAppReminder(bill, settings) {
  const msg = `Namaskar ${bill.residentName},\n\nFriendly reminder from *${settings.societyName}* (${bill.flatNo}).\n\nMaintenance due for *${bill.month}*: *${formatINR(bill.total)}*\n• Base Maintenance: ${formatINR(bill.maintenance)}\n• Sinking Fund: ${formatINR(bill.sinkingFund)}\n• Water Charges: ${formatINR(bill.waterCharge)}${bill.penalty ? `\n• Late Fee: ${formatINR(bill.penalty)}` : ''}\n\nPay via UPI ID: *${settings.upiId}*\nThank you!`;
  return msg;
}

export function buildUpiUri(upiId, payeeName, amount, note) {
  const params = new URLSearchParams({
    pa: upiId,
    pn: payeeName,
    am: String(amount),
    cu: 'INR',
    tn: note
  });
  return `upi://pay?${params.toString()}`;
}
