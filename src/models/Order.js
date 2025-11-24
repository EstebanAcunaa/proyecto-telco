import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Order = sequelize.define('Order', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    },
    onUpdate: 'CASCADE',
    onDelete: 'RESTRICT'
  },
  totalAmount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      min: {
        args: [0],
        msg: 'El monto total no puede ser negativo'
      }
    }
  },
  status: {
    type: DataTypes.ENUM('pending', 'processing', 'shipped', 'delivered', 'cancelled'),
    defaultValue: 'pending',
    allowNull: false
  },
  // Shipping Address - almacenado como JSON
  shippingAddress: {
    type: DataTypes.JSONB,
    allowNull: true,
    validate: {
      isValidAddress(value) {
        if (value) {
          const requiredFields = ['street', 'city', 'state', 'zipCode', 'country'];
          const hasAllFields = requiredFields.every(field => value[field]);
          if (!hasAllFields) {
            throw new Error('La dirección de envío debe incluir: calle, ciudad, estado, código postal y país');
          }
        }
      }
    }
  },
  paymentMethod: {
    type: DataTypes.ENUM('credit_card', 'debit_card', 'paypal', 'cash'),
    allowNull: false,
    validate: {
      notEmpty: {
        msg: 'El método de pago es requerido'
      }
    }
  }
}, {
  tableName: 'orders',
  timestamps: true,
  underscored: true
});

export default Order;
