import {
  toCents,
  parseBalance,
  parseTransactionAmount,
  addCurrency,
  subtractCurrency,
  formatCurrency,
  extractBitcoinRate,
  convertToBitcoin
} from './currency';

describe('currency utilities', () => {
  describe('parseTransactionAmount', () => {
    it('parses positive whole and two-decimal numbers and strings', () => {
      expect(parseTransactionAmount(25)).toBe(25);
      expect(parseTransactionAmount(19.99)).toBe(19.99);
      expect(parseTransactionAmount('42.50')).toBe(42.5);
      expect(parseTransactionAmount(' .75 ')).toBe(0.75);
    });

    it('rejects zero, negative values, NaN, Infinity, and sub-cent precision', () => {
      expect(parseTransactionAmount(0)).toBeNull();
      expect(parseTransactionAmount('0.00')).toBeNull();
      expect(parseTransactionAmount(-10)).toBeNull();
      expect(parseTransactionAmount('-10.50')).toBeNull();
      expect(parseTransactionAmount(NaN)).toBeNull();
      expect(parseTransactionAmount(Infinity)).toBeNull();
      expect(parseTransactionAmount(10.125)).toBeNull();
      expect(parseTransactionAmount('10.125')).toBeNull();
    });

    it('rejects non-numeric strings and non-primitive inputs', () => {
      expect(parseTransactionAmount('')).toBeNull();
      expect(parseTransactionAmount('   ')).toBeNull();
      expect(parseTransactionAmount('25cad')).toBeNull();
      expect(parseTransactionAmount(null)).toBeNull();
      expect(parseTransactionAmount(undefined)).toBeNull();
      expect(parseTransactionAmount(true)).toBeNull();
      expect(parseTransactionAmount({})).toBeNull();
    });
  });

  describe('parseBalance and toCents', () => {
    it('accepts zero balances while rejecting negative or malformed values', () => {
      expect(parseBalance(0)).toBe(0);
      expect(parseBalance('0')).toBe(0);
      expect(parseBalance('150.25')).toBe(150.25);
      expect(parseBalance(-0.01)).toBeNull();
      expect(toCents('19.99')).toBe(1999);
    });
  });

  describe('addCurrency and subtractCurrency', () => {
    it('eliminates IEEE-754 floating-point drift during deposits and withdrawals', () => {
      expect(addCurrency(0.1, 0.2)).toBe(0.3);
      expect(addCurrency(19.99, 5.05)).toBe(25.04);
      expect(subtractCurrency(100.1, 0.2)).toBe(99.9);
      expect(subtractCurrency(25.04, 25.04)).toBe(0);
    });

    it('rejects overdrafts and invalid transaction operands', () => {
      expect(subtractCurrency(20, 20.01)).toBeNull();
      expect(subtractCurrency(0, 1)).toBeNull();
      expect(addCurrency(20, -5)).toBeNull();
      expect(addCurrency(20, NaN)).toBeNull();
    });
  });

  describe('formatCurrency', () => {
    it('formats balances deterministically with two decimal places and thousands separators', () => {
      expect(formatCurrency(0)).toBe('0.00');
      expect(formatCurrency(20)).toBe('20.00');
      expect(formatCurrency(14250.5)).toBe('14,250.50');
      expect(formatCurrency(NaN)).toBe('0.00');
    });
  });

  describe('extractBitcoinRate and convertToBitcoin', () => {
    it('extracts numeric rate_float or comma-separated rate strings from CoinDesk BPI payloads', () => {
      expect(
        extractBitcoinRate({
          bpi: {
            CAD: { code: 'CAD', rate: '13,101.5800', rate_float: 13101.58 }
          }
        })
      ).toBe(13101.58);

      expect(
        extractBitcoinRate({
          bpi: {
            CAD: { code: 'CAD', rate: '1,024,500.75' }
          }
        })
      ).toBe(1024500.75);

      expect(
        extractBitcoinRate(
          {
            bpi: {
              USD: { code: 'USD', rate: '10,329.3075' }
            }
          },
          'CAD'
        )
      ).toBe(10329.3075);
    });

    it('returns null for missing, zero, negative, or malformed BPI payloads', () => {
      expect(extractBitcoinRate(null)).toBeNull();
      expect(extractBitcoinRate({})).toBeNull();
      expect(extractBitcoinRate({ bpi: { CAD: { rate: '0' } } })).toBeNull();
      expect(extractBitcoinRate({ bpi: { CAD: { rate_float: -100 } } })).toBeNull();
      expect(extractBitcoinRate({ bpi: { CAD: { rate: 'unavailable' } } })).toBeNull();
    });

    it('converts fiat balances to satoshi-precision 8-decimal BTC strings', () => {
      expect(convertToBitcoin(0, 13101.58)).toBe('0.00000000');
      expect(convertToBitcoin(13101.58, 13101.58)).toBe('1.00000000');
      expect(convertToBitcoin(14000, 13101.58)).toBe('1.06857341');
      expect(convertToBitcoin(100, 0)).toBeNull();
      expect(convertToBitcoin(-50, 13101.58)).toBeNull();
    });
  });
});
