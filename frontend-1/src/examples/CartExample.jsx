/**
 * Example implementation of the ShoppingCart component
 * This file demonstrates how to integrate the cart into your application
 */

import { useDispatch } from 'react-redux';
import { addItemToCart } from '../redux/cart.slice';
import ShoppingCart from '../components/ShoppingCart';
import { formatINR } from '../utils/currency';
import { ShoppingCart as CartIcon } from 'lucide-react';

// Example: Product listing page with "Add to Cart" functionality
export function ProductListingExample() {
  const dispatch = useDispatch();

  // Sample products
  const products = [
    {
      id: 1,
      name: 'Premium Cotton T-Shirt',
      price: 499,
      stock: 15,
      image: '/images/tshirt.jpg',
      description: 'Comfortable cotton t-shirt for everyday wear',
    },
    {
      id: 2,
      name: 'Denim Jeans',
      price: 1299,
      stock: 8,
      image: '/images/jeans.jpg',
      description: 'Classic blue denim jeans',
    },
    {
      id: 3,
      name: 'Running Shoes',
      price: 2499,
      stock: 12,
      image: '/images/shoes.jpg',
      description: 'Lightweight running shoes',
    },
  ];

  const handleAddToCart = (product) => {
    dispatch(
      addItemToCart({
        product: {
          id: product.id,
          name: product.name,
          price: product.price,
          countInStock: product.stock,
          image: product.image,
        },
        quantity: 1,
      })
    );
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-8">Products</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((product) => (
          <div
            key={product.id}
            className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow"
          >
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-48 object-cover"
            />
            <div className="p-4">
              <h3 className="text-xl font-semibold mb-2">{product.name}</h3>
              <p className="text-gray-600 text-sm mb-4">{product.description}</p>
              <div className="flex justify-between items-center">
                <span className="text-2xl font-bold text-blue-600">
                  {formatINR(product.price)}
                </span>
                <button
                  onClick={() => handleAddToCart(product)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
                >
                  Add to Cart
                </button>
              </div>
              <p className="text-sm text-gray-500 mt-2">
                {product.stock} items in stock
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Example: Cart page with routing
export function CartPageExample() {
  return (
    <div>
      <ShoppingCart />
    </div>
  );
}

// Example: Cart icon with item count in header
export function HeaderCartIcon() {
  const cartItems = useSelector((state) => state.cartReducer.cartItems);
  const itemCount = cartItems.reduce((total, item) => total + item.quantity, 0);

  return (
    <a
      href="/cart"
      className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors"
      aria-label={`Shopping cart with ${itemCount} items`}
    >
      <CartIcon className="w-6 h-6" />
      {itemCount > 0 && (
        <span
          className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center"
          aria-hidden="true"
        >
          {itemCount > 99 ? '99+' : itemCount}
        </span>
      )}
    </a>
  );
}

// Example: Quick add button with quantity selector
export function QuickAddExample({ product }) {
  const dispatch = useDispatch();
  const [quantity, setQuantity] = React.useState(1);

  const handleQuickAdd = () => {
    dispatch(
      addItemToCart({
        product: {
          id: product.id,
          name: product.name,
          price: product.price,
          countInStock: product.stock,
          image: product.image,
        },
        quantity: quantity,
      })
    );
    setQuantity(1); // Reset quantity
  };

  return (
    <div className="flex items-center gap-2">
      <select
        value={quantity}
        onChange={(e) => setQuantity(parseInt(e.target.value))}
        className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        {[...Array(Math.min(10, product.stock))].map((_, i) => (
          <option key={i + 1} value={i + 1}>
            {i + 1}
          </option>
        ))}
      </select>
      <button
        onClick={handleQuickAdd}
        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
      >
        Add to Cart
      </button>
    </div>
  );
}

// Example: Integration with React Router
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';

export function AppWithRouterExample() {
  return (
    <Router>
      <nav className="bg-white shadow-md p-4">
        <div className="container mx-auto flex justify-between items-center">
          <Link to="/" className="text-2xl font-bold text-blue-600">
            My Store
          </Link>
          <div className="flex gap-4 items-center">
            <Link to="/products" className="hover:text-blue-600">
              Products
            </Link>
            <Link to="/cart" className="hover:text-blue-600">
              <HeaderCartIcon />
            </Link>
          </div>
        </div>
      </nav>

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/products" element={<ProductListingExample />} />
        <Route path="/cart" element={<CartPageExample />} />
      </Routes>
    </Router>
  );
}

// Example: Custom cart summary widget
export function CartSummaryWidget() {
  const cartItems = useSelector((state) => state.cartReducer.cartItems);
  const subtotal = cartItems.reduce(
    (acc, item) => acc + item.price * item.quantity,
    0
  );

  if (cartItems.length === 0) {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 bg-white rounded-lg shadow-lg p-4 max-w-xs">
      <h3 className="font-semibold mb-2">Cart Summary</h3>
      <p className="text-sm text-gray-600">
        {cartItems.length} {cartItems.length === 1 ? 'item' : 'items'}
      </p>
      <p className="text-lg font-bold text-blue-600 mb-2">
        {formatINR(subtotal)}
      </p>
      <a
        href="/cart"
        className="block w-full text-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
      >
        View Cart
      </a>
    </div>
  );
}

// Example: Usage in main App.jsx
/*
import { Provider } from 'react-redux';
import store from './redux/store';
import { AppWithRouterExample } from './examples/CartExample';

function App() {
  return (
    <Provider store={store}>
      <AppWithRouterExample />
    </Provider>
  );
}

export default App;
*/
