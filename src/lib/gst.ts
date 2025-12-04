import { GSTCalculation } from '@/types/hotel';

// GST rates for hotel rooms in India
// Rooms with tariff < ₹1000: Exempt
// Rooms with tariff ₹1000 - ₹7500: 12% GST
// Rooms with tariff > ₹7500: 18% GST

export const getGSTRate = (roomPricePerDay: number): number => {
  if (roomPricePerDay < 1000) return 0;
  if (roomPricePerDay <= 7500) return 12;
  return 18;
};

export const calculateGST = (roomPricePerDay: number, totalDays: number): GSTCalculation => {
  const subtotal = roomPricePerDay * totalDays;
  const gstRate = getGSTRate(roomPricePerDay);
  const gstAmount = (subtotal * gstRate) / 100;
  const cgst = gstAmount / 2;
  const sgst = gstAmount / 2;
  const totalAmount = subtotal + gstAmount;

  return {
    subtotal,
    gstRate,
    gstAmount,
    cgst,
    sgst,
    totalAmount,
  };
};

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
  }).format(amount);
};
