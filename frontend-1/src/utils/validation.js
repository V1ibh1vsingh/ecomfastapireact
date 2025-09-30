import * as yup from 'yup';

/**
 * Indian states for dropdown
 */
export const INDIAN_STATES = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
  'Andaman and Nicobar Islands',
  'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi',
  'Jammu and Kashmir',
  'Ladakh',
  'Lakshadweep',
  'Puducherry',
];

/**
 * Validate Indian mobile number
 * @param {string} mobile - Mobile number
 * @returns {boolean} Is valid
 */
export const isValidIndianMobile = (mobile) => {
  const regex = /^[6-9]\d{9}$/;
  return regex.test(mobile);
};

/**
 * Validate Indian pincode
 * @param {string} pincode - Pincode
 * @returns {boolean} Is valid
 */
export const isValidPincode = (pincode) => {
  const regex = /^[1-9][0-9]{5}$/;
  return regex.test(pincode);
};

/**
 * Validate GST number
 * @param {string} gst - GST number
 * @returns {boolean} Is valid
 */
export const isValidGST = (gst) => {
  const regex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
  return regex.test(gst);
};

/**
 * Yup schema for Indian address validation
 */
export const addressSchema = yup.object().shape({
  fullName: yup
    .string()
    .required('Full name is required')
    .min(3, 'Name must be at least 3 characters')
    .max(50, 'Name must not exceed 50 characters')
    .matches(/^[a-zA-Z\s]+$/, 'Name can only contain letters'),
  
  mobile: yup
    .string()
    .required('Mobile number is required')
    .test('valid-mobile', 'Invalid Indian mobile number', isValidIndianMobile),
  
  pincode: yup
    .string()
    .required('Pincode is required')
    .test('valid-pincode', 'Invalid pincode', isValidPincode),
  
  addressLine1: yup
    .string()
    .required('Address line 1 is required')
    .min(10, 'Address must be at least 10 characters')
    .max(100, 'Address must not exceed 100 characters'),
  
  addressLine2: yup
    .string()
    .max(100, 'Address must not exceed 100 characters'),
  
  city: yup
    .string()
    .required('City is required')
    .min(2, 'City must be at least 2 characters')
    .max(50, 'City must not exceed 50 characters'),
  
  state: yup
    .string()
    .required('State is required')
    .oneOf(INDIAN_STATES, 'Please select a valid state'),
  
  landmark: yup
    .string()
    .max(100, 'Landmark must not exceed 100 characters'),
  
  email: yup
    .string()
    .email('Invalid email address')
    .required('Email is required'),
});

/**
 * Validate cart quantity
 * @param {number} quantity - Quantity value
 * @param {number} maxStock - Maximum stock available
 * @returns {object} Validation result
 */
export const validateQuantity = (quantity, maxStock) => {
  const qty = parseInt(quantity);
  
  if (isNaN(qty) || qty < 1) {
    return {
      valid: false,
      message: 'Quantity must be at least 1',
      value: 1,
    };
  }
  
  if (qty > maxStock) {
    return {
      valid: false,
      message: `Only ${maxStock} items available in stock`,
      value: maxStock,
    };
  }
  
  if (qty > 10) {
    return {
      valid: false,
      message: 'Maximum 10 items allowed per product',
      value: 10,
    };
  }
  
  return {
    valid: true,
    message: '',
    value: qty,
  };
};
