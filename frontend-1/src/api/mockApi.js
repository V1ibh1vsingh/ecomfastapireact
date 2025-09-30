const products = [
    {
      id: 1,
      name: 'Wireless Mouse',
      price: 1200,
      image: 'https://via.placeholder.com/150',
    },
    {
      id: 2,
      name: 'Mechanical Keyboard',
      price: 4500,
      image: 'https://via.placeholder.com/150',
    },
    {
      id: 3,
      name: 'USB-C Hub',
      price: 2500,
      image: 'https://via.placeholder.com/150',
    },
    {
        id: 4,
        name: 'Laptop Stand',
        price: 1800,
        image: 'https://via.placeholder.com/150',
    },
  ];
  
  export const fetchProducts = () => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(products);
      }, 500);
    });
  };

  export const createOrder = (amount) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({ orderId: `order_${Date.now()}`, amount });
      }, 500);
    });
  };
  
