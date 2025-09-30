import { describe, it, expect } from 'vitest';
import {
  isValidIndianMobile,
  isValidPincode,
  isValidGST,
  validateQuantity,
  addressSchema,
  INDIAN_STATES,
} from '../validation';

describe('Validation Utils', () => {
  describe('isValidIndianMobile', () => {
    it('should validate correct mobile numbers', () => {
      expect(isValidIndianMobile('9876543210')).toBe(true);
      expect(isValidIndianMobile('8123456789')).toBe(true);
      expect(isValidIndianMobile('7000000000')).toBe(true);
      expect(isValidIndianMobile('6999999999')).toBe(true);
    });

    it('should reject invalid mobile numbers', () => {
      expect(isValidIndianMobile('1234567890')).toBe(false); // Starts with 1
      expect(isValidIndianMobile('987654321')).toBe(false); // 9 digits
      expect(isValidIndianMobile('98765432101')).toBe(false); // 11 digits
      expect(isValidIndianMobile('abcdefghij')).toBe(false); // Letters
      expect(isValidIndianMobile('')).toBe(false); // Empty
    });
  });

  describe('isValidPincode', () => {
    it('should validate correct pincodes', () => {
      expect(isValidPincode('110001')).toBe(true);
      expect(isValidPincode('400001')).toBe(true);
      expect(isValidPincode('560001')).toBe(true);
    });

    it('should reject invalid pincodes', () => {
      expect(isValidPincode('000000')).toBe(false); // Starts with 0
      expect(isValidPincode('11001')).toBe(false); // 5 digits
      expect(isValidPincode('1100011')).toBe(false); // 7 digits
      expect(isValidPincode('abcdef')).toBe(false); // Letters
      expect(isValidPincode('')).toBe(false); // Empty
    });
  });

  describe('isValidGST', () => {
    it('should validate correct GST numbers', () => {
      expect(isValidGST('29ABCDE1234F1Z5')).toBe(true);
      expect(isValidGST('27AAAAA0000A1ZA')).toBe(true);
    });

    it('should reject invalid GST numbers', () => {
      expect(isValidGST('29ABCDE1234F1Z')).toBe(false); // 14 chars
      expect(isValidGST('29ABCDE1234F1Z56')).toBe(false); // 16 chars
      expect(isValidGST('2AABCDE1234F1Z5')).toBe(false); // Wrong format
      expect(isValidGST('')).toBe(false); // Empty
    });
  });

  describe('validateQuantity', () => {
    it('should validate quantity within stock', () => {
      const result = validateQuantity(5, 10);
      expect(result.valid).toBe(true);
      expect(result.value).toBe(5);
      expect(result.message).toBe('');
    });

    it('should reject quantity less than 1', () => {
      const result = validateQuantity(0, 10);
      expect(result.valid).toBe(false);
      expect(result.value).toBe(1);
      expect(result.message).toContain('at least 1');
    });

    it('should reject quantity exceeding stock', () => {
      const result = validateQuantity(15, 10);
      expect(result.valid).toBe(false);
      expect(result.value).toBe(10);
      expect(result.message).toContain('10 items available');
    });

    it('should limit maximum quantity to 10', () => {
      const result = validateQuantity(15, 20);
      expect(result.valid).toBe(false);
      expect(result.value).toBe(10);
      expect(result.message).toContain('Maximum 10');
    });

    it('should handle invalid input', () => {
      const result = validateQuantity('abc', 10);
      expect(result.valid).toBe(false);
      expect(result.value).toBe(1);
    });
  });

  describe('addressSchema', () => {
    const validAddress = {
      fullName: 'John Doe',
      mobile: '9876543210',
      email: 'john@example.com',
      addressLine1: 'House No 123, Street Name',
      addressLine2: 'Near Park',
      city: 'Mumbai',
      state: 'Maharashtra',
      pincode: '400001',
      landmark: 'Opposite Temple',
    };

    it('should validate correct address', async () => {
      await expect(addressSchema.validate(validAddress)).resolves.toBeTruthy();
    });

    it('should reject missing required fields', async () => {
      const invalidAddress = { ...validAddress, fullName: '' };
      await expect(addressSchema.validate(invalidAddress)).rejects.toThrow();
    });

    it('should reject invalid mobile number', async () => {
      const invalidAddress = { ...validAddress, mobile: '1234567890' };
      await expect(addressSchema.validate(invalidAddress)).rejects.toThrow();
    });

    it('should reject invalid email', async () => {
      const invalidAddress = { ...validAddress, email: 'invalid-email' };
      await expect(addressSchema.validate(invalidAddress)).rejects.toThrow();
    });

    it('should reject invalid pincode', async () => {
      const invalidAddress = { ...validAddress, pincode: '00000' };
      await expect(addressSchema.validate(invalidAddress)).rejects.toThrow();
    });

    it('should reject invalid state', async () => {
      const invalidAddress = { ...validAddress, state: 'Invalid State' };
      await expect(addressSchema.validate(invalidAddress)).rejects.toThrow();
    });

    it('should accept optional fields as empty', async () => {
      const minimalAddress = {
        fullName: 'John Doe',
        mobile: '9876543210',
        email: 'john@example.com',
        addressLine1: 'House No 123, Street Name',
        addressLine2: '',
        city: 'Mumbai',
        state: 'Maharashtra',
        pincode: '400001',
        landmark: '',
      };
      await expect(addressSchema.validate(minimalAddress)).resolves.toBeTruthy();
    });
  });

  describe('INDIAN_STATES', () => {
    it('should contain all major Indian states', () => {
      expect(INDIAN_STATES).toContain('Maharashtra');
      expect(INDIAN_STATES).toContain('Karnataka');
      expect(INDIAN_STATES).toContain('Tamil Nadu');
      expect(INDIAN_STATES).toContain('Delhi');
    });

    it('should have at least 36 states/UTs', () => {
      expect(INDIAN_STATES.length).toBeGreaterThanOrEqual(36);
    });
  });
});
