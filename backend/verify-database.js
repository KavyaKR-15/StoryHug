const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

async function verify() {
  await mongoose.connect(process.env.MONGO_URI, { tls: true });
  const User = require('./models/User');
  const Book = require('./models/Book');
  const Rental = require('./models/Rental');
  const History = require('./models/History');
  const Order = require('./models/Order');

  console.log('=== VERIFICATION CHECKS ===');

  // 1. Users
  const users = await User.find({ role: 'user' }, 'name email plan');
  console.log('Total Readers (role=user):', users.length);
  users.forEach(u => console.log(` - ${u.name} (${u.email}): ${u.plan}`));

  // 2. Books
  const booksCount = await Book.countDocuments();
  console.log('\nTotal Books in DB:', booksCount);

  // 3. Harshiv History & Rentals
  const harshiv = await User.findOne({ name: /Harshiv/i });
  const harshivRentals = await Rental.countDocuments({ userId: harshiv._id });
  const harshivHistory = await History.countDocuments({ userId: harshiv._id });
  console.log(`\nHarshiv (${harshiv.name}) Records:`);
  console.log(` - Rentals count: ${harshivRentals}`);
  console.log(` - History logs count: ${harshivHistory}`);

  // 4. Archana
  const archana = await User.findOne({ name: /Archana/i });
  const archanaRentals = await Rental.find({ userId: archana._id }).populate('bookId', 'title');
  const archanaOrder = await Order.findOne({ userId: archana._id });
  console.log(`\nArchana Records:`);
  console.log(` - Plan: ${archana.plan}`);
  console.log(` - Order ID: ${archanaOrder.orderId}, Amount: ₹${archanaOrder.totalAmount}`);
  console.log(` - Rentals (${archanaRentals.length}):`, archanaRentals.map(r => r.bookId ? r.bookId.title : 'N/A'));

  // 5. Total Orders & Revenue
  const orders = await Order.find({ status: { $in: ['RETURNED', 'BORROWED_ACTIVE', 'ORDER_CONFIRMED'] } });
  const totalRev = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
  console.log(`\nActive / Completed Orders in DB: ${orders.length}`);
  console.log(`Total Generated Revenue: ₹${totalRev}`);

  // 6. Test /dashboard-stats logic directly
  const distinctUserIds = await Rental.distinct('userId');
  const borrowingUsers = await User.find({ _id: { $in: distinctUserIds }, role: 'user' });
  console.log(`Subscribed Users with rental activity: ${borrowingUsers.length}`);

  process.exit(0);
}

verify().catch(err => {
  console.error(err);
  process.exit(1);
});
