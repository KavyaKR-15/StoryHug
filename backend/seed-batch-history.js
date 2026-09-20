const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
dotenv.config();

const Book = require('./models/Book');
const User = require('./models/User');
const Rental = require('./models/Rental');
const History = require('./models/History');
const Order = require('./models/Order');

// 1. Missing Books to ensure exist in DB
const missingBooksToSeed = [
  {
    title: 'Rabindranath Tagore',
    author: 'Maple Press',
    category: 'Biography',
    ageGroup: '6-8 years',
    description: 'An inspiring biography of Nobel laureate poet, philosopher, and polymath Rabindranath Tagore for young readers.',
    totalCopies: 5,
    availableCopies: 5,
    status: 'active'
  },
  {
    title: 'Tales From Acorn Wood Little Library - Colours',
    author: 'Julia Donaldson',
    category: 'Alphabet & Counting Books',
    ageGroup: '3-5 years',
    description: 'A delightful lift-the-flap board book introducing basic colours with friends from Acorn Wood.',
    totalCopies: 5,
    availableCopies: 5,
    status: 'active'
  },
  {
    title: 'Tales From Acorn Wood Little Library - Opposite',
    author: 'Julia Donaldson',
    category: 'Emotion & Social Skills Books',
    ageGroup: '3-5 years',
    description: 'A fun-filled board book exploring opposites in the magical world of Acorn Wood.',
    totalCopies: 5,
    availableCopies: 5,
    status: 'active'
  },
  {
    title: 'Tales From Acorn Wood Little Library - Counting',
    author: 'Julia Donaldson',
    category: 'Alphabet & Counting Books',
    ageGroup: '3-5 years',
    description: 'Learn numbers and counting with the lovely woodland animal friends.',
    totalCopies: 5,
    availableCopies: 5,
    status: 'active'
  },
  {
    title: 'Tales From Acorn Wood Little Library - Friends',
    author: 'Julia Donaldson',
    category: 'Bedtime Stories',
    ageGroup: '3-5 years',
    description: 'Celebrate friendship and playtime with the charming characters of Acorn Wood.',
    totalCopies: 5,
    availableCopies: 5,
    status: 'active'
  }
];

// 2. Reader Accounts to register
const readersToRegister = [
  {
    key: 'premikaa',
    name: 'Premikaa S & Dharaneesh S',
    email: 'premikaa.dharaneesh@storyhug.com',
    phone: '9876543211',
    age: 6,
    address: 'Coimbatore',
    school: 'StoryHug Reader',
    standard: '1st Grade',
    plan: '₹250 Plan',
    role: 'user'
  },
  {
    key: 'lohit',
    name: 'Lohit V & Bharanishree V',
    email: 'lohit.bharanishree@storyhug.com',
    phone: '9876543212',
    age: 5,
    address: 'Coimbatore',
    school: 'StoryHug Reader',
    standard: 'UKG',
    plan: '₹250 Plan',
    role: 'user'
  },
  {
    key: 'iyal',
    name: 'Iyal Tharagai',
    email: 'iyaltharagai@storyhug.com',
    phone: '9876543213',
    age: 4,
    address: 'Coimbatore',
    school: 'StoryHug Reader',
    standard: 'LKG',
    plan: '₹250 Plan',
    role: 'user'
  },
  {
    key: 'archana',
    name: 'Archana',
    email: 'archana@storyhug.com',
    phone: '9876543214',
    age: 7,
    address: 'Coimbatore',
    school: 'StoryHug Reader',
    standard: '2nd Grade',
    plan: '₹200 Plan',
    role: 'user'
  }
];

// 3. Batches definitions (1 - 16)
const batchDefinitions = [
  {
    batchNumber: 1,
    userKey: 'harshiv',
    month: 'December',
    startDate: new Date('2025-12-19T10:00:00.000Z'),
    endDate: new Date('2026-01-19T10:00:00.000Z'),
    cost: 250,
    bookTitles: [
      'Look Who’s Hiding: Zoo',
      'Biscuit Loves the Library',
      'Polar Bear, Polar Bear, What Do You Hear?',
      'You Are My Everything',
      'Ready to Catch Magical Creatures'
    ]
  },
  {
    batchNumber: 2,
    userKey: 'premikaa',
    month: 'December',
    startDate: new Date('2025-12-19T10:00:00.000Z'),
    endDate: new Date('2026-01-19T10:00:00.000Z'),
    cost: 250,
    bookTitles: [
      'Owl Babies',
      'Goldilocks and the Three Bears Board Book',
      'I Love You, Mummy Bear',
      'The Three Little Pigs',
      '5 Minute Tales- Dinosaur Stories'
    ]
  },
  {
    batchNumber: 3,
    userKey: 'lohit',
    month: 'January',
    startDate: new Date('2026-01-05T10:00:00.000Z'),
    endDate: new Date('2026-02-05T10:00:00.000Z'),
    cost: 250,
    bookTitles: [
      'Open Up! Open Up!',
      'The Very Hungry Caterpillar',
      "Where Is Baby'S Belly Button?",
      'I Love You Forever and A Day',
      'The Going To Bed Book'
    ]
  },
  {
    batchNumber: 4,
    userKey: 'iyal',
    month: 'January',
    startDate: new Date('2026-01-13T10:00:00.000Z'),
    endDate: new Date('2026-02-13T10:00:00.000Z'),
    cost: 250,
    bookTitles: [
      'Elmo Can… Taste! Touch! Smell! See! Hear!',
      'We Love to Cuddle',
      'Tales From Acorn Wood Little Library - Colours',
      'It’s Time to Say Goodnight – A Sweet and Gentle Bedtime Book for Kids',
      'Who Says Quack?'
    ]
  },
  {
    batchNumber: 5,
    userKey: 'harshiv',
    month: 'January',
    startDate: new Date('2026-01-19T10:00:00.000Z'),
    endDate: new Date('2026-02-19T10:00:00.000Z'),
    cost: 250,
    bookTitles: [
      'Kids Encyclopedia -Science',
      'My Little Book of Planets',
      'Scientist – A. P. J. Abdul Kalam',
      'The Cherry Tree',
      'Story Book for Kids - Panchatantra Stories'
    ]
  },
  {
    batchNumber: 6,
    userKey: 'premikaa',
    month: 'February',
    startDate: new Date('2026-02-19T10:00:00.000Z'),
    endDate: new Date('2026-03-19T10:00:00.000Z'),
    cost: 250,
    bookTitles: [
      'Polar Bear, Polar Bear, What Do You Hear?',
      'The Three Little Pigs',
      'Tales From Acorn Wood Little Library - Opposite',
      'Tales From Acorn Wood Little Library - Counting',
      'Tales From Acorn Wood Little Library - Friends'
    ]
  },
  {
    batchNumber: 7,
    userKey: 'harshiv',
    month: 'February',
    startDate: new Date('2026-02-19T10:00:00.000Z'),
    endDate: new Date('2026-03-19T10:00:00.000Z'),
    cost: 250,
    bookTitles: [
      'Kids Encyclopedia -Science',
      'My Little Book of Planets',
      'Scientist – A. P. J. Abdul Kalam',
      'The Cherry Tree',
      'Story Book for Kids - Panchatantra Stories'
    ]
  },
  {
    batchNumber: 8,
    userKey: 'harshiv',
    month: 'March',
    startDate: new Date('2026-03-19T10:00:00.000Z'),
    endDate: new Date('2026-04-19T10:00:00.000Z'),
    cost: 250,
    bookTitles: [
      'Kids Encyclopedia -Space',
      'Scientist – C. V. Raman',
      'Mahabharata: Stories of Valor and Virtue',
      '5 Minutes Fairy Tales: The Pied Piper of Hamelin',
      'போகன்வில்லாக் கனவு'
    ]
  },
  {
    batchNumber: 9,
    userKey: 'harshiv',
    month: 'April',
    startDate: new Date('2026-04-19T10:00:00.000Z'),
    endDate: new Date('2026-05-19T10:00:00.000Z'),
    cost: 250,
    bookTitles: [
      'Nanammal and Kamalathal',
      'Scientist – Charles Darwin',
      'Kids Encyclopedia -Inventions and Discoveries',
      'Getting Granny’s Glasses',
      'கடை வீதி கலகலக்கும்'
    ]
  },
  {
    batchNumber: 10,
    userKey: 'premikaa',
    month: 'April',
    startDate: new Date('2026-04-19T10:00:00.000Z'),
    endDate: new Date('2026-05-19T10:00:00.000Z'),
    cost: 250,
    bookTitles: [
      'Kids Encyclopedia -Space',
      'Scientist – C. V. Raman',
      'Mahabharata: Stories of Valor and Virtue',
      '5 Minutes Fairy Tales: The Pied Piper of Hamelin',
      'போகன்வில்லாக் கனவு'
    ]
  },
  {
    batchNumber: 11,
    userKey: 'lohit',
    month: 'April',
    startDate: new Date('2026-04-19T10:00:00.000Z'),
    endDate: new Date('2026-05-19T10:00:00.000Z'),
    cost: 250,
    bookTitles: [
      'We Love to Cuddle',
      'Monkey mischief',
      'Who Says Quack?',
      'It’s Time to Say Goodnight – A Sweet and Gentle Bedtime Book for Kids',
      'Tales From Acorn Wood Little Library - Colours'
    ]
  },
  {
    batchNumber: 12,
    userKey: 'harshiv',
    month: 'May',
    startDate: new Date('2026-05-19T10:00:00.000Z'),
    endDate: new Date('2026-06-19T10:00:00.000Z'),
    cost: 250,
    bookTitles: [
      'Lost And Found',
      'A Day at the Seashore',
      'Kids Encyclopedia -Indian History',
      'The Day Grandfather Tickled a Tiger',
      'பாப்பா பாப்பா கதை கேளு'
    ]
  },
  {
    batchNumber: 13,
    userKey: 'harshiv',
    month: 'June',
    startDate: new Date('2026-06-29T10:00:00.000Z'),
    endDate: new Date('2026-07-29T10:00:00.000Z'),
    cost: 250,
    bookTitles: [
      'Adventures of Tintin- Explorers on the moon',
      'The Tree Lover',
      'கதைப்போமா'
    ]
  },
  {
    batchNumber: 14,
    userKey: 'harshiv',
    month: 'July',
    startDate: new Date('2026-07-19T10:00:00.000Z'),
    endDate: new Date('2026-08-19T10:00:00.000Z'),
    cost: 250,
    bookTitles: [
      'Little Krishna: Illustrated Untold Stories from Childhood',
      'Cat out of the water',
      'What is the moon',
      'Elmo Can… Taste! Touch! Smell! See! Hear!',
      'அக்பர் பீர்பாலின் ஒழுக்கக் கதைகள்'
    ]
  },
  {
    batchNumber: 15,
    userKey: 'harshiv',
    month: 'August',
    startDate: new Date('2026-08-19T10:00:00.000Z'),
    endDate: new Date('2026-09-19T10:00:00.000Z'),
    cost: 250,
    bookTitles: [
      'Rabindranath Tagore',
      'Kids Encyclopedia - Human Body',
      '5 Minutes Fairy Tales: Pinocchio',
      'Scientist – Galileo Galilei',
      "Goby's noisy best friend"
    ]
  },
  {
    batchNumber: 16,
    userKey: 'archana',
    month: 'August',
    startDate: new Date('2026-08-19T10:00:00.000Z'),
    endDate: new Date('2026-09-19T10:00:00.000Z'),
    cost: 200,
    bookTitles: [
      'The Upside-Down King: Unusual Tales about Rama and Krishna',
      'The Daughter from a Wishing Tree: Unusual Tales about Women in Mythology'
    ]
  }
];

async function seed() {
  try {
    console.log('Connecting to MongoDB Atlas...');
    await mongoose.connect(process.env.MONGO_URI, { tls: true });
    console.log('Connected successfully!');

    // 1. Ensure missing books exist
    console.log('\n--- Step 1: Checking and Seeding Missing Books ---');
    for (const b of missingBooksToSeed) {
      let existing = await Book.findOne({ title: b.title });
      if (!existing) {
        existing = await Book.create(b);
        console.log(`+ Created book: "${b.title}" (${existing._id})`);
      } else {
        console.log(`= Book exists: "${b.title}" (${existing._id})`);
      }
    }

    // Cache all books by title for fast ID lookup
    const allBooks = await Book.find({});
    const bookMap = new Map();
    allBooks.forEach(b => bookMap.set(b.title, b));

    // 2. Identify or Create Users
    console.log('\n--- Step 2: Ensuring Readers Exist ---');
    const userMap = new Map();

    // Harshiv (existing user)
    const harshivUser = await User.findOne({
      $or: [
        { email: 'arcammansenthan@gmail.com' },
        { name: /Harshiv/i }
      ]
    });
    if (!harshivUser) {
      throw new Error('Harshiv user not found in database! Expected arcammansenthan@gmail.com');
    }
    userMap.set('harshiv', harshivUser);
    console.log(`= Found registered Harshiv: "${harshivUser.name}" (${harshivUser._id})`);

    // Register new readers
    const defaultPassword = await bcrypt.hash('Storyhug@123', 10);
    for (const r of readersToRegister) {
      let user = await User.findOne({
        $or: [
          { email: r.email },
          { name: r.name }
        ]
      });

      if (!user) {
        user = await User.create({
          name: r.name,
          email: r.email,
          password: defaultPassword,
          phone: r.phone,
          age: r.age,
          address: r.address,
          school: r.school,
          standard: r.standard,
          plan: r.plan,
          role: r.role
        });
        console.log(`+ Registered new reader: "${user.name}" (${user.email}, Plan: ${user.plan})`);
      } else {
        // Ensure plan is accurate (e.g. ₹200 Plan for Archana)
        if (user.plan !== r.plan) {
          user.plan = r.plan;
          await user.save();
          console.log(`~ Updated plan for "${user.name}" to ${r.plan}`);
        }
        console.log(`= Reader exists: "${user.name}" (${user._id})`);
      }
      userMap.set(r.key, user);
    }

    // 3. Populate Batches 1 to 16
    console.log('\n--- Step 3: Populating Batches 1 to 16 ---');
    let ordersCreated = 0;
    let rentalsCreated = 0;
    let historyCreated = 0;

    for (const batch of batchDefinitions) {
      const user = userMap.get(batch.userKey);
      if (!user) {
        console.error(`User for key "${batch.userKey}" not found!`);
        continue;
      }

      const orderCode = `#BATCH-ORD-${String(batch.batchNumber).padStart(2, '0')}`;
      let order = await Order.findOne({ orderId: orderCode });

      // Resolve book documents
      const batchBooks = [];
      for (const title of batch.bookTitles) {
        const bookDoc = bookMap.get(title);
        if (!bookDoc) {
          console.error(`Warning: Book title not found: "${title}" in Batch ${batch.batchNumber}`);
          continue;
        }
        batchBooks.push({
          bookId: bookDoc._id,
          title: bookDoc.title,
          author: bookDoc.author,
          image: bookDoc.image || '',
          quantity: 1
        });
      }

      if (!order) {
        order = await Order.create({
          orderId: orderCode,
          userId: user._id,
          readerName: user.name,
          readerContact: user.phone,
          deliveryAddress: user.address,
          books: batchBooks,
          totalAmount: batch.cost,
          rentalDuration: 30,
          orderDate: batch.startDate,
          status: 'RETURNED',
          receivedAt: batch.startDate,
          borrowingStartDate: batch.startDate,
          borrowingEndDate: batch.endDate
        });
        ordersCreated++;
        console.log(`+ Created Order ${orderCode} for ${user.name} (Amount: ₹${batch.cost}, Books: ${batchBooks.length})`);
      } else {
        console.log(`= Order ${orderCode} already exists for ${user.name}`);
      }

      // Create Rentals and History logs for each book in the batch
      for (const item of batchBooks) {
        // Check if rental record already created for this batch order and book
        let rental = await Rental.findOne({
          orderId: order._id,
          bookId: item.bookId
        });

        if (!rental) {
          rental = await Rental.create({
            userId: user._id,
            bookId: item.bookId,
            orderId: order._id,
            packageAmount: batch.cost,
            numberOfBooks: 1,
            borrowDate: batch.startDate,
            dueDate: batch.endDate,
            returnDate: batch.endDate,
            status: 'Returned',
            returnStatus: 'RETURNED',
            returnRequestedDate: batch.endDate,
            returnedBy: user._id
          });
          rentalsCreated++;

          // History - Borrowed
          await History.create({
            userId: user._id,
            bookId: item.bookId,
            action: 'Borrowed',
            date: batch.startDate
          });
          historyCreated++;

          // History - Returned
          await History.create({
            userId: user._id,
            bookId: item.bookId,
            action: 'Returned',
            date: batch.endDate
          });
          historyCreated++;
        }
      }
    }

    console.log('\n========================================');
    console.log('Seeding Summary:');
    console.log(`- Orders created: ${ordersCreated}`);
    console.log(`- Rentals created: ${rentalsCreated}`);
    console.log(`- History logs created: ${historyCreated}`);
    console.log('========================================');

    process.exit(0);
  } catch (err) {
    console.error('Error in seed process:', err);
    process.exit(1);
  }
}

seed();
