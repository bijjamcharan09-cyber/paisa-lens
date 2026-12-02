import { describe, it, expect } from 'vitest';
import { parseAmount, detectTransactionType, extractMerchant, parseSms } from '../sms';

describe('SMS Parser', () => {
  describe('parseAmount', () => {
    it('should parse Rs. 500 format', () => {
      expect(parseAmount('UPI debit: Rs. 500.00 from ABC')).toBe(500);
    });

    it('should parse ₹500 format', () => {
      expect(parseAmount('₹500 credited to your account')).toBe(500);
    });

    it('should parse plain number format', () => {
      expect(parseAmount('Amount: 1000.50')).toBe(1000.5);
    });

    it('should return null for no amount', () => {
      expect(parseAmount('No amount mentioned')).toBeNull();
    });
  });

  describe('detectTransactionType', () => {
    it('should detect debit for "paid" keyword', () => {
      expect(detectTransactionType('ABC paid Rs. 500 to XYZ')).toBe('debit');
    });

    it('should detect debit for "debited" keyword', () => {
      expect(detectTransactionType('Your account debited Rs. 500')).toBe('debit');
    });

    it('should detect credit for "credited" keyword', () => {
      expect(detectTransactionType('XYZ credited Rs. 500 to your account')).toBe('credit');
    });

    it('should detect credit for "deposited" keyword', () => {
      expect(detectTransactionType('Amount deposited Rs. 1000')).toBe('credit');
    });
  });

  describe('extractMerchant', () => {
    it('should extract merchant from UPI payment pattern', () => {
      expect(extractMerchant('UPI debit: Rs. 500.00 to Dominos Pizza')).toBe('Dominos Pizza');
    });

    it('should extract merchant from bank payment pattern', () => {
      expect(extractMerchant('Your account debited Rs. 500 for Amazon.in')).toBe('Amazon.in');
    });
  });

  describe('parseSms', () => {
    it('should parse complete UPI debit SMS', () => {
      const result = parseSms(
        'UPI Debit: ABC paid Rs. 500.00 to Dominos on 15/01/2025. Ref: 12345'
      );

      expect(result.transaction).toBeDefined();
      expect(result.transaction?.amount).toBe(500);
      expect(result.transaction?.type).toBe('debit');
      expect(result.transaction?.merchant).toBe('Dominos');
      expect(result.transaction?.status).toBe('success');
      expect(result.confidence).toBeGreaterThan(0.5);
    });

    it('should parse complete UPI credit SMS', () => {
      const result = parseSms(
        'XYZ credited Rs. 1000.00 to your account. Ref: 67890'
      );

      expect(result.transaction).toBeDefined();
      expect(result.transaction?.amount).toBe(1000);
      expect(result.transaction?.type).toBe('credit');
      expect(result.transaction?.status).toBe('success');
    });

    it('should parse bank debit SMS', () => {
      const result = parseSms(
        'Your A/C XXXX debited Rs. 500.00 for Amazon.in. Balance: Rs. 10000'
      );

      expect(result.transaction).toBeDefined();
      expect(result.transaction?.amount).toBe(500);
      expect(result.transaction?.type).toBe('debit');
      expect(result.transaction?.merchant).toBe('Amazon.in');
    });

    it('should detect failed transactions', () => {
      const result = parseSms(
        'Transaction failed: Rs. 500.00 payment declined'
      );

      expect(result.transaction?.status).toBe('failed');
    });

    it('should skip OTP messages', () => {
      const sms = 'OTP for your transaction is 123456';
      const result = parseSms(sms);

      // OTPs should not be parsed as transactions
      expect(result.transaction).toBeUndefined();
    });
  });
});