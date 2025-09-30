import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import Checkout from '../components/Checkout/Checkout';

describe('Checkout', () => {
  it('renders form fields', () => {
    render(<Checkout />);
    expect(screen.getByLabelText('Full Name')).toBeInTheDocument();
    expect(screen.getByLabelText('Address')).toBeInTheDocument();
  });

  it('shows validation errors', () => {
    render(<Checkout />);
    fireEvent.click(screen.getByText('Proceed to Payment'));
    expect(screen.getByText('Name is required')).toBeInTheDocument();
  });
});
