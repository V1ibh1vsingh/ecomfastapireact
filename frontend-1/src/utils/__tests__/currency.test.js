import { describe, it, expect } from 'vitest';
import { formatINR, parseINR, calculateGST, calculateShipping } from '../currency';

describe('Currency Utils', () => {
  describe('formatINR', () => {
    it('should format number to INR with symbol', () => {
      expect(formatINR(1000)).toBe('₹1,000.00');
      expect(formatINR(1234.56)).toBe('₹1,234.56');
      expect(formatINR(0)).toBe('₹0.00');
    });

    it('should format number to INR without symbol', () => {
      expect(formatINR(1000, false)).toBe('1,000.00');
      expect(formatINR(1234.56, false)).toBe('1,234.56');
    });

    it('should handle invalid inputs', () => {
      expect(formatINR(null)).toBe('₹0.00');
      expect(formatINR(undefined)).toBe('₹0.00');
      expect(formatINR(NaN)).toBe('₹0.00');
    });

    it('should handle large numbers with Indian numbering system', () => {
      expect(formatINR(100000)).toBe('₹1,00,000.00');
      expect(formatINR(1000000)).toBe('₹10,00,000.00');
    });
  });

  describe('parseINR', () => {
    it('should parse INR formatted string to number', () => {
      expect(parseINR('₹1,000.00')).toBe(1000);
      expect(parseINR('₹1,234.56')).toBe(1234.56);
      expect(parseINR('1,000')).toBe(1000);
    });

    it('should handle numbers directly', () => {
      expect(parseINR(1000)).toBe(1000);
      expect(parseINR(1234.56)).toBe(1234.56);
    });

    it('should handle invalid inputs', () => {
      expect(parseINR('')).toBe(0);
      expect(parseINR(null)).toBe(0);
      expect(parseINR(undefined)).toBe(0);
    });
  });

  describe('calculateGST', () => {
    it('should calculate GST with default rate of 18%', () => {
      const result = calculateGST(1000);
      expect(result.base).toBe(1000);
      expect(result.gst).toBe(180);
      expect(result.gstRate).toBe(18);
      expect(result.total).toBe(1180);
    });

    it('should calculate GST with custom rate', () => {
      const result = calculateGST(1000, 12);
      expect(result.base).toBe(1000);
      expect(result.gst).toBe(120);
      expect(result.gstRate).toBe(12);
      expect(result.total).toBe(1120);
    });

    it('should handle decimal amounts', () => {
      const result = calculateGST(999.99);
      expect(result.base).toBe(999.99);
      expect(result.gst).toBe(180);
      expect(result.total).toBe(1179.99);
    });

    it('should handle zero amount', () => {
      const result = calculateGST(0);
      expect(result.base).toBe(0);
      expect(result.gst).toBe(0);
      expect(result.total).toBe(0);
    });
  });

  describe('calculateShipping', () => {
    it('should return free shipping for orders above ₹500', () => {
      const result = calculateShipping(600);
      expect(result.charges).toBe(0);
      expect(result.isFree).toBe(true);
      expect(result.message).toContain('Free shipping');
    });

    it('should charge ₹40 for metro cities', () => {
      const result = calculateShipping(300, '110001');
      expect(result.charges).toBe(40);
      expect(result.isFree).toBe(false);
      expect(result.message).toContain('Metro');
    });

    it('should charge ₹60 for non-metro cities', () => {
      const result = calculateShipping(300, '123456');
      expect(result.charges).toBe(60);
      expect(result.isFree).toBe(false);
      expect(result.message).toContain('Standard');
    });

    it('should handle empty pincode', () => {
      const result = calculateShipping(300, '');
      expect(result.charges).toBe(60);
      expect(result.isFree).toBe(false);
    });
  });
});
