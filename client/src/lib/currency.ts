export function formatINR(amountInPaise: number): string {
  const rupees = amountInPaise / 100;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(rupees);
}

export function formatINRCompact(amountInPaise: number): string {
  const rupees = amountInPaise / 100;
  if (rupees >= 10000000) {
    return `₹${(rupees / 10000000).toFixed(2)} Cr`;
  } else if (rupees >= 100000) {
    return `₹${(rupees / 100000).toFixed(2)} L`;
  } else if (rupees >= 1000) {
    return `₹${(rupees / 1000).toFixed(2)} K`;
  }
  return formatINR(amountInPaise);
}

export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const day = d.getDate().toString().padStart(2, '0');
  const month = (d.getMonth() + 1).toString().padStart(2, '0');
  const year = d.getFullYear();
  return `${day}-${month}-${year}`;
}

export function parseIndianDate(dateStr: string): Date {
  const parts = dateStr.split('-');
  if (parts.length === 3 && parts[0].length === 2) {
    const [day, month, year] = parts;
    return new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
  }
  return new Date(dateStr);
}
