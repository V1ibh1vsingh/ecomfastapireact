import React, { useMemo, useState, useEffect, useId } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { removeFromCart, updateCartQuantity } from '../redux/cart.slice';
import Loader from './Loader';
import Error from './Error';
import Success from './Success';
import RazorpayCheckout from './RazorpayCheckout';
import { formatINR } from '../utils/currency';
import { INDIAN_STATES, isValidPincode, isValidPhone } from '../utils/india';

export default function ShoppingCart() {
  const dispatch = useDispatch();
  const { cartItems } = useSelector((s) => s.cartReducer);
  const orderState = useSelector((s) => s.orderReducer);
  const [touched, setTouched] = useState({});
  const [address, setAddress] = useState({
    fullName: '',
    phone: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    pincode: '',
    country: 'India',
  });
  const [messages, setMessages] = useState([]);
  const liveRegionId = useId();

  useEffect(() => {
    try {
      const raw = localStorage.getItem('currentUser');
      if (raw) {
        const u = JSON.parse(raw);
        setAddress((a) => ({ ...a, fullName: u.name || a.fullName }));
      }
    } catch (_) {
      // ignore
    }
  }, []);

  const subtotal = useMemo(
    () => cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0),
    [cartItems]
  );

  const errors = useMemo(() => {
    const e = {};
    if (!address.fullName?.trim()) e.fullName = 'Full name is required.';
    if (!isValidPhone(address.phone)) e.phone = 'Enter a valid 10-digit Indian mobile number.';
    if (!address.addressLine1?.trim()) e.addressLine1 = 'Address line 1 is required.';
    if (!address.city?.trim()) e.city = 'City is required.';
    if (!address.state?.trim()) e.state = 'State is required.';
    if (!isValidPincode(address.pincode)) e.pincode = 'Enter a valid 6-digit PIN code.';
    if (address.country !== 'India') e.country = 'Country must be India.';
    return e;
  }, [address]);

  const isFormValid = Object.keys(errors).length === 0;

  useEffect(() => {
    const msgs = [];
    if (orderState.placeOrderSuccess) msgs.push('Your Order Placed Successfully');
    if (orderState.placeOrderError) msgs.push('Payment failed. Please try again.');
    setMessages(msgs);
  }, [orderState.placeOrderSuccess, orderState.placeOrderError]);

  const onFieldChange = (field) => (e) => {
    const value = e.target.value;
    setAddress((a) => ({ ...a, [field]: value }));
  };

  const onBlur = (field) => () => setTouched((t) => ({ ...t, [field]: true }));

  return (
    <div className="px-4 md:px-6 lg:px-8 py-6">
      <h1 className="text-2xl font-semibold mb-4">Shopping Cart</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2">
          <div role="table" aria-label="Cart items" className="w-full overflow-x-auto">
            <div role="rowgroup">
              <div role="row" className="grid grid-cols-12 font-medium border-b py-2">
                <div role="columnheader" className="col-span-5">Item</div>
                <div role="columnheader" className="col-span-2 text-right">Price</div>
                <div role="columnheader" className="col-span-2 text-right">Qty</div>
                <div role="columnheader" className="col-span-2 text-right">Total</div>
                <div role="columnheader" className="col-span-1 text-center">Remove</div>
              </div>
              {cartItems.length === 0 && (
                <div role="row" className="py-6 text-gray-600">Your cart is empty.</div>
              )}
              {cartItems.map((item) => (
                <div role="row" key={item.id} className="grid grid-cols-12 items-center border-b py-3">
                  <div role="cell" className="col-span-5">{item.name}</div>
                  <div role="cell" className="col-span-2 text-right">{formatINR(item.price)}</div>
                  <div role="cell" className="col-span-2 text-right">
                    <label htmlFor={`qty-${item.id}`} className="sr-only">Quantity</label>
                    <input
                      id={`qty-${item.id}`}
                      name={`qty-${item.id}`}
                      type="number"
                      min={1}
                      max={item.countInStock || undefined}
                      value={item.quantity}
                      onChange={(e) =>
                        dispatch(
                          updateCartQuantity({ id: item.id, quantity: Number(e.target.value) })
                        )
                      }
                      className="w-20 border rounded px-2 py-1 text-right"
                    />
                  </div>
                  <div role="cell" className="col-span-2 text-right">{formatINR(item.quantity * item.price)}</div>
                  <div role="cell" className="col-span-1 text-center">
                    <button
                      type="button"
                      onClick={() => dispatch(removeFromCart({ id: item.id }))}
                      className="text-red-600 hover:underline"
                      aria-label={`Remove ${item.name} from cart`}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <aside className="lg:col-span-1" aria-labelledby="order-summary-title">
          <div className="border rounded p-4">
            <h2 id="order-summary-title" className="text-lg font-medium mb-2">Order Summary</h2>
            <div className="flex justify-between py-1">
              <span>Subtotal</span>
              <span data-testid="subtotal-value">{formatINR(subtotal)}</span>
            </div>
            <hr className="my-2" />
            <h3 className="text-md font-medium mb-2">Shipping Address</h3>

            <div className="space-y-3">
              <div>
                <label htmlFor="fullName" className="block text-sm font-medium">Full name</label>
                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  value={address.fullName}
                  onChange={onFieldChange('fullName')}
                  onBlur={onBlur('fullName')}
                  className="mt-1 block w-full border rounded px-3 py-2"
                  autoComplete="name"
                />
                {touched.fullName && errors.fullName && (
                  <p id="err-fullName" className="text-red-600 text-sm" role="alert">{errors.fullName}</p>
                )}
              </div>

              <div>
                <label htmlFor="phone" className="block text-sm font-medium">Phone</label>
                <input
                  id="phone"
                  name="phone"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  type="tel"
                  value={address.phone}
                  onChange={onFieldChange('phone')}
                  onBlur={onBlur('phone')}
                  className="mt-1 block w-full border rounded px-3 py-2"
                  placeholder="10-digit mobile number"
                  autoComplete="tel"
                />
                {touched.phone && errors.phone && (
                  <p id="err-phone" className="text-red-600 text-sm" role="alert">{errors.phone}</p>
                )}
              </div>

              <div>
                <label htmlFor="addressLine1" className="block text-sm font-medium">Address line 1</label>
                <input
                  id="addressLine1"
                  name="addressLine1"
                  type="text"
                  value={address.addressLine1}
                  onChange={onFieldChange('addressLine1')}
                  onBlur={onBlur('addressLine1')}
                  className="mt-1 block w-full border rounded px-3 py-2"
                  autoComplete="address-line1"
                />
                {touched.addressLine1 && errors.addressLine1 && (
                  <p id="err-addressLine1" className="text-red-600 text-sm" role="alert">{errors.addressLine1}</p>
                )}
              </div>

              <div>
                <label htmlFor="addressLine2" className="block text-sm font-medium">Address line 2 (optional)</label>
                <input
                  id="addressLine2"
                  name="addressLine2"
                  type="text"
                  value={address.addressLine2}
                  onChange={onFieldChange('addressLine2')}
                  className="mt-1 block w-full border rounded px-3 py-2"
                  autoComplete="address-line2"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="city" className="block text-sm font-medium">City</label>
                  <input
                    id="city"
                    name="city"
                    type="text"
                    value={address.city}
                    onChange={onFieldChange('city')}
                    onBlur={onBlur('city')}
                    className="mt-1 block w-full border rounded px-3 py-2"
                    autoComplete="address-level2"
                  />
                  {touched.city && errors.city && (
                    <p id="err-city" className="text-red-600 text-sm" role="alert">{errors.city}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="state" className="block text-sm font-medium">State</label>
                  <select
                    id="state"
                    name="state"
                    value={address.state}
                    onChange={onFieldChange('state')}
                    onBlur={onBlur('state')}
                    className="mt-1 block w-full border rounded px-3 py-2 bg-white"
                    autoComplete="address-level1"
                  >
                    <option value="">Select state</option>
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                  {touched.state && errors.state && (
                    <p id="err-state" className="text-red-600 text-sm" role="alert">{errors.state}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="pincode" className="block text-sm font-medium">PIN code</label>
                  <input
                    id="pincode"
                    name="pincode"
                    inputMode="numeric"
                    pattern="\\d{6}"
                    maxLength={6}
                    type="text"
                    value={address.pincode}
                    onChange={(e) => {
                      const v = e.target.value.replace(/[^0-9]/g, '').slice(0, 6);
                      setAddress((a) => ({ ...a, pincode: v }));
                    }}
                    onBlur={onBlur('pincode')}
                    className="mt-1 block w-full border rounded px-3 py-2"
                    autoComplete="postal-code"
                  />
                  {touched.pincode && errors.pincode && (
                    <p id="err-pincode" className="text-red-600 text-sm" role="alert">{errors.pincode}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="country" className="block text-sm font-medium">Country</label>
                  <input
                    id="country"
                    name="country"
                    type="text"
                    value={address.country}
                    disabled
                    className="mt-1 block w-full border rounded px-3 py-2 bg-gray-100"
                  />
                </div>
              </div>

              <div className="pt-2">
                <RazorpayCheckout
                  amountINR={subtotal}
                  address={address}
                  disabled={!isFormValid || subtotal <= 0}
                  aria-describedby={liveRegionId}
                />
              </div>

              {orderState.placeOrderLoading && (
                <div role="status" aria-live="polite" className="mt-2">
                  <Loader />
                </div>
              )}
              {orderState.placeOrderError && (
                <Error error="Payment failed. Please try again." />
              )}
              {orderState.placeOrderSuccess && (
                <Success success="Your Order Placed Successfully" />
              )}

              <div id={liveRegionId} aria-live="polite" className="sr-only">
                {messages.join('. ')}
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
