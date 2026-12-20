const mongoose = require('mongoose');

const RentalSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  bookId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Book',
    required: true
  },
  orderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order'
  },
  packageAmount: {
    type: Number,
    default: 250
  },
  numberOfBooks: {
    type: Number,
    default: 1
  },
  borrowDate: {
    type: Date,
    default: Date.now
  },
  dueDate: {
    type: Date,
    required: true
  },
  returnDate: {
    type: Date
  },
  status: {
    type: String,
    enum: ['Active', 'Returned', 'Overdue'],
    default: 'Active'
  },
  returnStatus: {
    type: String,
    enum: ['NOT_REQUESTED', 'RETURN_REQUESTED', 'RETURNED', 'RETURN_REJECTED'],
    default: 'NOT_REQUESTED'
  },
  returnRequestedDate: {
    type: Date
  },
  returnRejectionReason: {
    type: String
  },
  returnedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
});

RentalSchema.index({ userId: 1, status: 1 });
RentalSchema.index({ orderId: 1 });
RentalSchema.index({ returnStatus: 1 });

module.exports = mongoose.model('Rental', RentalSchema);

