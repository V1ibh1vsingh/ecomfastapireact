import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { removeFromCart, updateQuantity } from '../../redux/cartSlice';
import Checkout from '../Checkout/Checkout';
import './ShoppingCart.css';

const ShoppingCart = () => {
  const [showCheckout, setShowCheckout] = useState(false);
  const dispatch = useDispatch();
  const cartItems = useSelector((state) => state.cart.items);

  const handleRemove = (id) => {
    dispatch(removeFromCart(id));
  };

  const handleQuantityChange = (id, quantity) => {
    if (quantity > 0) {
      dispatch(updateQuantity({ id, quantity }));
    }
  };

  const subtotal = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);

  return (
    <div className="shopping-cart">
      {showCheckout ? (
        <Checkout amount={subtotal} />
      ) : (
        <>
          <h2>Your Shopping Cart</h2>
          {cartItems.length === 0 ? (
            <p>Your cart is empty.</p>
          ) : (
            <>
              <ul>
                {cartItems.map((item) => (
                  <li key={item.id} className="cart-item">
                    <img src={item.image} alt={item.name} />
                    <div className="item-details">
                      <h3>{item.name}</h3>
                      <p>₹{item.price.toLocaleString('en-IN')}</p>
                      <div className="quantity-control">
                        <button onClick={() => handleQuantityChange(item.id, item.quantity - 1)}>-</button>
                        <span>{item.quantity}</span>
                        <button onClick={() => handleQuantityChange(item.id, item.quantity + 1)}>+</button>
                      </div>
                      <button className="remove-btn" onClick={() => handleRemove(item.id)}>Remove</button>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="cart-summary">
                <p>Subtotal: ₹{subtotal.toLocaleString('en-IN')}</p>
                <button className="checkout-btn" onClick={() => setShowCheckout(true)}>Proceed to Checkout</button>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
};

export default ShoppingCart;
