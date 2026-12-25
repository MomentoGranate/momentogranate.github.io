// Los partidos cortados cada quince minutos. El descuento cuenta en el tramo en que terminó cada tiempo.
export const TRAMOS = ['1 a 15', '16 a 30', '31 a 45', '46 a 60', '61 a 75', '76 a 90', 'Alargue'];
export const tramo = (m) => (m > 90 ? 6 : Math.max(0, Math.ceil(m / 15) - 1));
