const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

const User = require('./models/User');
const Book = require('./models/Book');
const Rental = require('./models/Rental');
const History = require('./models/History');
const Order = require('./models/Order');
const Notification = require('./models/Notification');

const runVerification = async () => {
  console.log('--- Starting MongoDB Schema & Connection Verification ---');
  
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/storyhug';
    console.log(`Connecting to database: ${mongoUri}`);
    await mongoose.connect(mongoUri);
    console.log('SUCCESS: Connected to MongoDB.');

    // 1. Verify User schema by creating a mock student
    console.log('Testing User Schema creation...');
    const testEmail = `student_${Date.now()}@test.com`;
    const mockStudent = new User({
      name: 'Test Reader',
      email: testEmail,
      password: 'hashedpassword123',
      phone: '9876543210',
      age: 10,
      address: 'Test Home Address, Mumbai',
      school: 'Test Primary School',
      standard: '5th Grade',
      role: 'user'
    });
    const savedStudent = await mockStudent.save();
    console.log(`SUCCESS: User record created: ${savedStudent.name} (${savedStudent.email})`);

    // 2. Verify Book schema
    console.log('Testing Book Schema creation...');
    const mockBook = new Book({
      title: 'The Magic Treehouse',
      author: 'Mary Pope Osborne',
      category: 'Adventure',
      ageGroup: '6-8 years',
      description: 'A magical story of sibling adventure.',
      image: '',
      totalCopies: 5,
      availableCopies: 5,
      status: 'active'
    });
    const savedBook = await mockBook.save();
    console.log(`SUCCESS: Book record created: "${savedBook.title}"`);

    // 3. Verify Rental schema
    console.log('Testing Rental Schema creation...');
    const borrowDate = new Date();
    const dueDate = new Date();
    dueDate.setDate(borrowDate.getDate() + 30);
    
    const mockRental = new Rental({
      userId: savedStudent._id,
      bookId: savedBook._id,
      packageAmount: 250,
      numberOfBooks: 1,
      borrowDate,
      dueDate,
      status: 'Active'
    });
    const savedRental = await mockRental.save();
    console.log(`SUCCESS: Rental record created. Due: ${savedRental.dueDate.toLocaleDateString()}`);

    // 4. Verify History schema
    console.log('Testing History Schema creation...');
    const mockHistory = new History({
      userId: savedStudent._id,
      bookId: savedBook._id,
      action: 'Borrowed',
      date: borrowDate
    });
    const savedHistory = await mockHistory.save();
    console.log(`SUCCESS: History record created. Action: ${savedHistory.action}`);

    // 4.5 Verify Order and Notification schemas
    console.log('Testing Order & Notification Schema creation...');
    const mockOrder = new Order({
      orderId: '#ORD_TEST_99',
      userId: savedStudent._id,
      readerName: savedStudent.name,
      readerContact: savedStudent.phone,
      books: [{
        bookId: savedBook._id,
        title: savedBook.title,
        author: savedBook.author,
        quantity: 1
      }],
      totalAmount: 250,
      rentalDuration: 30,
      deliveryAddress: savedStudent.address,
      status: 'ORDER_PLACED'
    });
    const savedOrder = await mockOrder.save();
    console.log(`SUCCESS: Order record created: ${savedOrder.orderId}`);

    const mockNotification = new Notification({
      userId: savedStudent._id,
      role: 'user',
      title: 'Test Notification',
      message: 'This is a test notification.',
      orderId: savedOrder._id
    });
    const savedNotification = await mockNotification.save();
    console.log(`SUCCESS: Notification record created: ${savedNotification.title}`);

    // 5. Clean up testing records
    console.log('Cleaning up mock verification records...');
    await User.deleteOne({ _id: savedStudent._id });
    await Book.deleteOne({ _id: savedBook._id });
    await Rental.deleteOne({ _id: savedRental._id });
    await History.deleteOne({ _id: savedHistory._id });
    await Order.deleteOne({ _id: savedOrder._id });
    await Notification.deleteOne({ _id: savedNotification._id });
    console.log('SUCCESS: Clean up complete.');

    console.log('--- ALL AUTOMATED SCHEMA TESTS PASSED SUCCESSFULLY! ✅ ---');
    process.exit(0);
  } catch (error) {
    console.error('ERROR during verification process:', error);
    process.exit(1);
  }
};

runVerification();
