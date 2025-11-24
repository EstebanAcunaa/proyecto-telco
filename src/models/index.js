import sequelize from '../config/database.js';
import User from './User.js';
import Product from './Product.js';
import Order from './Order.js';
import OrderItem from './OrderItem.js';
import Cart from './Cart.js';
import CartItem from './CartItem.js';

// Definir asociaciones entre modelos

// User <-> Order (1:N)
User.hasMany(Order, {
  foreignKey: 'userId',
  as: 'orders'
});
Order.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user'
});

// Order <-> OrderItem (1:N)
Order.hasMany(OrderItem, {
  foreignKey: 'orderId',
  as: 'items'
});
OrderItem.belongsTo(Order, {
  foreignKey: 'orderId',
  as: 'order'
});

// Product <-> OrderItem (1:N)
Product.hasMany(OrderItem, {
  foreignKey: 'productId',
  as: 'orderItems'
});
OrderItem.belongsTo(Product, {
  foreignKey: 'productId',
  as: 'product'
});

// User <-> Cart (1:1)
User.hasOne(Cart, {
  foreignKey: 'userId',
  as: 'cart'
});
Cart.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user'
});

// Cart <-> CartItem (1:N)
Cart.hasMany(CartItem, {
  foreignKey: 'cartId',
  as: 'items'
});
CartItem.belongsTo(Cart, {
  foreignKey: 'cartId',
  as: 'cart'
});

// Product <-> CartItem (1:N)
Product.hasMany(CartItem, {
  foreignKey: 'productId',
  as: 'cartItems'
});
CartItem.belongsTo(Product, {
  foreignKey: 'productId',
  as: 'product'
});

// Exportar modelos y sequelize
export {
  sequelize,
  User,
  Product,
  Order,
  OrderItem,
  Cart,
  CartItem
};

export default {
  sequelize,
  User,
  Product,
  Order,
  OrderItem,
  Cart,
  CartItem
};
