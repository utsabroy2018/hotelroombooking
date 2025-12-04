// simple GST helper. For India, generally split into CGST+SGST for intra-state.
// Here gstPercent is the total (e.g., 18). gstAmount = subtotal * gstPercent / 100.


export const calculateGST = ({ subTotal = 0, gstPercent = 18 }) => {
const gstAmount = +(subTotal * (gstPercent / 100));
const total = +(subTotal + gstAmount);
return { gstAmount: Number(gstAmount.toFixed(2)), total: Number(total.toFixed(2)) };
};