// Scale fiat amounts to integer cents to eliminate IEEE-754 drift across ledger updates.
const MAX_SAFE_CENTS = Number.MAX_SAFE_INTEGER;
const DECIMAL_CURRENCY_PATTERN = /^(?:\d+|\d*\.\d{1,2})$/;
const POSITIVE_RATE_PATTERN = /^\d+(\.\d+)?$/;

export const toCents = (value, allowZero = false) => {
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) {
      return null;
    }
    const scaled = value * 100;
    const rounded = Math.round(scaled);
    if (Math.abs(scaled - rounded) > 1e-6) {
      return null;
    }
    if ((allowZero ? rounded < 0 : rounded <= 0) || rounded > MAX_SAFE_CENTS) {
      return null;
    }
    return rounded;
  }

  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!DECIMAL_CURRENCY_PATTERN.test(trimmed)) {
      return null;
    }
    const [wholePart, fractionPart = ''] = trimmed.split('.');
    const whole = Number(wholePart || '0');
    const fraction = Number(`${fractionPart}00`.slice(0, 2));
    const cents = whole * 100 + fraction;
    if (!Number.isSafeInteger(cents) || cents > MAX_SAFE_CENTS) {
      return null;
    }
    if (allowZero ? cents < 0 : cents <= 0) {
      return null;
    }
    return cents;
  }

  return null;
};

export const parseBalance = value => {
  const cents = toCents(value, true);
  return cents === null ? null : cents / 100;
};

export const parseTransactionAmount = value => {
  const cents = toCents(value, false);
  return cents === null ? null : cents / 100;
};

export const addCurrency = (balance, amount) => {
  const balanceCents = toCents(balance, true);
  const amountCents = toCents(amount, false);
  if (balanceCents === null || amountCents === null) {
    return null;
  }
  const totalCents = balanceCents + amountCents;
  if (!Number.isSafeInteger(totalCents) || totalCents > MAX_SAFE_CENTS) {
    return null;
  }
  return totalCents / 100;
};

export const subtractCurrency = (balance, amount) => {
  const balanceCents = toCents(balance, true);
  const amountCents = toCents(amount, false);
  if (balanceCents === null || amountCents === null) {
    return null;
  }
  const remainingCents = balanceCents - amountCents;
  if (remainingCents < 0) {
    return null;
  }
  return remainingCents / 100;
};

export const formatCurrency = value => {
  const cents = toCents(value, true);
  if (cents === null) {
    return '0.00';
  }
  const dollars = Math.floor(cents / 100);
  const remainder = String(cents % 100).padStart(2, '0');
  const groupedDollars = String(dollars).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${groupedDollars}.${remainder}`;
};

export const extractBitcoinRate = (payload, currency = 'CAD') => {
  if (!payload || typeof payload !== 'object') {
    return null;
  }

  if (typeof payload.rate === 'number' && Number.isFinite(payload.rate) && payload.rate > 0) {
    return payload.rate;
  }

  const bpi = payload.bpi;
  if (!bpi || typeof bpi !== 'object') {
    return null;
  }

  const normalizedCode =
    typeof currency === 'string' && currency.trim() ? currency.trim().toUpperCase() : 'CAD';
  const quote = bpi[normalizedCode] || bpi.CAD || bpi.USD;
  if (!quote || typeof quote !== 'object') {
    return null;
  }

  if (typeof quote.rate_float === 'number' && Number.isFinite(quote.rate_float) && quote.rate_float > 0) {
    return quote.rate_float;
  }

  if (typeof quote.rate === 'string') {
    const cleaned = quote.rate.replace(/,/g, '').trim();
    if (!POSITIVE_RATE_PATTERN.test(cleaned)) {
      return null;
    }
    const parsed = Number(cleaned);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  }

  return null;
};

export const convertToBitcoin = (balance, rate) => {
  const balanceCents = toCents(balance, true);
  if (balanceCents === null || typeof rate !== 'number' || !Number.isFinite(rate) || rate <= 0) {
    return null;
  }
  if (balanceCents === 0) {
    return '0.00000000';
  }
  const btcAmount = (balanceCents / 100) / rate;
  if (!Number.isFinite(btcAmount) || btcAmount < 0) {
    return null;
  }
  const satoshis = Math.round(btcAmount * 1e8);
  return (satoshis / 1e8).toFixed(8);
};
