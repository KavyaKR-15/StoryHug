const mongoose = require('mongoose');

const OrderSchema = new mongoose.Schema({
  orderId: {
    type: String,
    required: true,
    unique: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  readerName: {
    type: String,
    required: true
  },
  readerContact: {
    type: String,
    required: true
  },
  books: [{
    bookId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Book',
      required: true
    },
    title: {
      type: String,
      required: true
    },
    author: {
      type: String,
      required: true
    },
    image: {
      type: String,
      default: ''
    },
    quantity: {
      type: Number,
      default: 1
    }
  }],
  totalAmount: {
    type: Number,
    required: true
  },
  rentalDuration: {
    type: Number,
    required: true,
    default: 30
  },
  orderDate: {
    type: Date,
    default: Date.now
  },
  deliveryAddress: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: [
      'ORDER_PLACED',
      'ORDER_CONFIRMED',
      'OUT_FOR_DELIVERY',
      'DELIVERED',
      'RECEIVED',
      'BORROWED_ACTIVE',
      'RETURNED',
      'CANCELLED'
    ],
    default: 'ORDER_PLACED'
  },
  receivedAt: {
    type: Date
  },
  borrowingStartDate: {
    type: Date
  },
  borrowingEndDate: {
    type: Date
  }
});

OrderSchema.index({ userId: 1, orderDate: -1 });
OrderSchema.index({ status: 1, orderDate: -1 });

module.exports = mongoose.model('Order', OrderSchema);
