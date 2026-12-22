export const PRICE = 1200;
export const CODE = "MIKI";
export const MAX_QTY = 99;
export const normalize = (code:string) => code.trim().toUpperCase();
export const amount = (quantity:number, promo:boolean) => (promo ? PRICE * 9 / 10 : PRICE) * quantity;
export const money = (cents:number) => (cents/100).toLocaleString("fr-FR", {minimumFractionDigits:cents % 100 ? 2 : 0, maximumFractionDigits:2})+" €";
