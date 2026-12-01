
const currencyLocales = {
  KES: "en-KE",
  USD: "en-US",
  EUR: "en-IE",
  GBP: "en-GB",
};

export const formatCurrency = (amount, currency = "KES") => {
  const selectedCurrency = currencyLocales[currency] ? currency : "KES";

  return new Intl.NumberFormat(currencyLocales[selectedCurrency], {
    style: "currency",
    currency: selectedCurrency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);
};
