require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Record = require('../models/Record');

// Sample data
const sampleUsers = [
    {
        username: 'admin',
        email: 'admin@finance.com',
        password: 'admin123',
        role: 'admin'
    },
    {
        username: 'analyst',
        email: 'analyst@finance.com',
        password: 'analyst123',
        role: 'analyst'
    },
    {
        username: 'viewer',
        email: 'viewer@finance.com',
        password: 'viewer123',
        role: 'viewer'
    },
    {
        username: 'john_doe',
        email: 'john@example.com',
        password: 'user123',
        role: 'viewer'
    },
    {
        username: 'jane_smith',
        email: 'jane@example.com',
        password: 'user123',
        role: 'analyst'
    }
];

const sampleRecords = [
    // Income records
    {
        amount: 5000,
        type: 'income',
        category: 'Salary',
        date: new Date('2024-01-15'),
        description: 'Monthly salary'
    },
    {
        amount: 1500,
        type: 'income',
        category: 'Freelance',
        date: new Date('2024-01-20'),
        description: 'Web development project'
    },
    {
        amount: 800,
        type: 'income',
        category: 'Investment',
        date: new Date('2024-01-25'),
        description: 'Stock dividends'
    },
    {
        amount: 2000,
        type: 'income',
        category: 'Business',
        date: new Date('2024-02-01'),
        description: 'Consulting fees'
    },
    {
        amount: 500,
        type: 'income',
        category: 'Other Income',
        date: new Date('2024-02-10'),
        description: 'Cashback rewards'
    },
    {
        amount: 5200,
        type: 'income',
        category: 'Salary',
        date: new Date('2024-02-15'),
        description: 'Monthly salary'
    },
    {
        amount: 1200,
        type: 'income',
        category: 'Freelance',
        date: new Date('2024-02-18'),
        description: 'Mobile app development'
    },
    {
        amount: 600,
        type: 'income',
        category: 'Investment',
        date: new Date('2024-02-22'),
        description: 'Bond interest'
    },
    
    // Expense records
    {
        amount: 1200,
        type: 'expense',
        category: 'Housing',
        date: new Date('2024-01-01'),
        description: 'Monthly rent'
    },
    {
        amount: 150,
        type: 'expense',
        category: 'Utilities',
        date: new Date('2024-01-05'),
        description: 'Electricity bill'
    },
    {
        amount: 80,
        type: 'expense',
        category: 'Utilities',
        date: new Date('2024-01-05'),
        description: 'Internet bill'
    },
    {
        amount: 50,
        type: 'expense',
        category: 'Utilities',
        date: new Date('2024-01-05'),
        description: 'Water bill'
    },
    {
        amount: 300,
        type: 'expense',
        category: 'Food',
        date: new Date('2024-01-10'),
        description: 'Grocery shopping'
    },
    {
        amount: 80,
        type: 'expense',
        category: 'Transport',
        date: new Date('2024-01-12'),
        description: 'Gas and parking'
    },
    {
        amount: 200,
        type: 'expense',
        category: 'Healthcare',
        date: new Date('2024-01-15'),
        description: 'Doctor visit'
    },
    {
        amount: 150,
        type: 'expense',
        category: 'Entertainment',
        date: new Date('2024-01-18'),
        description: 'Movie and dinner'
    },
    {
        amount: 100,
        type: 'expense',
        category: 'Shopping',
        date: new Date('2024-01-20'),
        description: 'Clothing'
    },
    {
        amount: 500,
        type: 'expense',
        category: 'Education',
        date: new Date('2024-01-25'),
        description: 'Online course'
    },
    {
        amount: 1200,
        type: 'expense',
        category: 'Housing',
        date: new Date('2024-02-01'),
        description: 'Monthly rent'
    },
    {
        amount: 140,
        type: 'expense',
        category: 'Utilities',
        date: new Date('2024-02-05'),
        description: 'Electricity bill'
    },
    {
        amount: 80,
        type: 'expense',
        category: 'Utilities',
        date: new Date('2024-02-05'),
        description: 'Internet bill'
    },
    {
        amount: 50,
        type: 'expense',
        category: 'Utilities',
        date: new Date('2024-02-05'),
        description: 'Water bill'
    },
    {
        amount: 350,
        type: 'expense',
        category: 'Food',
        date: new Date('2024-02-08'),
        description: 'Grocery shopping'
    },
    {
        amount: 90,
        type: 'expense',
        category: 'Transport',
        date: new Date('2024-02-10'),
        description: 'Gas and parking'
    },
    {
        amount: 75,
        type: 'expense',
        category: 'Food',
        date: new Date('2024-02-12'),
        description: 'Restaurant dinner'
    },
    {
        amount: 180,
        type: 'expense',
        category: 'Entertainment',
        date: new Date('2024-02-14'),
        description: 'Concert tickets'
    },
    {
        amount: 250,
        type: 'expense',
        category: 'Shopping',
        date: new Date('2024-02-16'),
        description: 'Electronics'
    },
    {
        amount: 60,
        type: 'expense',
        category: 'Healthcare',
        date: new Date('2024-02-18'),
        description: 'Pharmacy'
    }
];

// Connect to database
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/finance_dashboard', {
    useNewUrlParser: true,
    useUnifiedTopology: true,
});

// Seed function
async function seedDatabase() {
    try {
        console.log('🌱 Starting database seeding...');

        // Clear existing data
        await User.deleteMany({});
        await Record.deleteMany({});
        console.log('🗑️  Cleared existing data');

        // Create users
        const createdUsers = [];
        for (const userData of sampleUsers) {
            const user = new User(userData);
            await user.save();
            createdUsers.push(user);
            console.log(`👤 Created user: ${user.username} (${user.role})`);
        }

        // Create records for different users
        const adminUser = createdUsers.find(u => u.role === 'admin');
        const viewerUser = createdUsers.find(u => u.username === 'viewer');
        const analystUser = createdUsers.find(u => u.username === 'analyst');

        for (let i = 0; i < sampleRecords.length; i++) {
            const recordData = sampleRecords[i];
            
            // Assign records to different users
            let createdBy;
            if (i % 3 === 0) {
                createdBy = adminUser._id;
            } else if (i % 3 === 1) {
                createdBy = viewerUser._id;
            } else {
                createdBy = analystUser._id;
            }
            
            const record = new Record({
                ...recordData,
                createdBy
            });
            await record.save();
        }

        console.log('💰 Created sample records');

        // Get record counts
        const userCount = await User.countDocuments();
        const recordCount = await Record.countDocuments();

        console.log('\n✅ Database seeding completed successfully!');
        console.log(`📊 Summary:`);
        console.log(`   - Users created: ${userCount}`);
        console.log(`   - Records created: ${recordCount}`);
        console.log('\n🔑 Login credentials:');
        console.log('   Admin: admin@finance.com / admin123');
        console.log('   Analyst: analyst@finance.com / analyst123');
        console.log('   Viewer: viewer@finance.com / viewer123');
        console.log('   User: john@example.com / user123');
        console.log('   User: jane@example.com / user123');

    } catch (error) {
        console.error('❌ Error seeding database:', error);
    } finally {
        await mongoose.disconnect();
        console.log('🔌 Database connection closed');
    }
}

// Run the seeding
seedDatabase();
