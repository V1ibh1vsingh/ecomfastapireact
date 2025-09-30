import React, { useState } from 'react';
import { createOrder } from '../../api/mockApi';
import './Checkout.css';

const Checkout = ({ amount }) => {
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name) newErrors.name = 'Name is required';
    if (!formData.address) newErrors.address = 'Address is required';
    if (!formData.city) newErrors.city = 'City is required';
    if (!formData.state) newErrors.state = 'State is required';
    if (!formData.pincode) newErrors.pincode = 'Pincode is required';
    return newErrors;
  };

  const handlePayment = async () => {
    const { orderId } = await createOrder(amount);

    const options = {
      key: 'YOUR_RAZORPAY_KEY_ID', // Replace with your key
      amount: amount * 100, // Amount in paise
      currency: 'INR',
      name: 'E-commerce Platform',
      description: 'Test Transaction',
      order_id: orderId,
      handler: function (response) {
        alert('Payment successful!');
        console.log(response);
      },
      prefill: {
        name: formData.name,
      },
    };

    const rzp = new window.Razorpay(options);
    rzp.open();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
    } else {
      handlePayment();
    }
  };

  return (
    <div className="checkout-container">
      <h2>Shipping Address</h2>
      <form onSubmit={handleSubmit} noValidate>
        {/* Form fields */}
        <button type="submit" className="submit-btn">Proceed to Payment</button>
      </form>
    </div>
  );
};

export default Checkout;
