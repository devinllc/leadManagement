import { MongoClient } from 'mongodb';
import bcrypt from 'bcryptjs';

const uri = 'mongodb+srv://incrypto09:VcFzmdvSgSbqHx5m@transcoding.jcngo.mongodb.net/?retryWrites=true&w=majority&appName=transcoding';

async function seedUsers() {
  const client = new MongoClient(uri);
  
  try {
    await client.connect();
    const db = client.db('leadmanagement');
    const users = db.collection('users');

    const testUsers = [
      {
        name: 'John Smith',
        email: 'john@example.com',
        password: 'user123',
        role: 'user'
      },
      {
        name: 'Sarah Johnson',
        email: 'sarah@example.com',
        password: 'user123',
        role: 'user'
      },
      {
        name: 'Mike Wilson',
        email: 'mike@example.com',
        password: 'user123',
        role: 'user'
      }
    ];

    for (const userData of testUsers) {
      // Check if user already exists
      const existingUser = await users.findOne({ email: userData.email });
      
      if (existingUser) {
        console.log(`User ${userData.email} already exists`);
        continue;
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(userData.password, 12);
      
      const user = {
        name: userData.name,
        email: userData.email,
        password: hashedPassword,
        role: userData.role,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const result = await users.insertOne(user);
      console.log(`Created user: ${userData.name} (${userData.email}) - ID: ${result.insertedId}`);
    }

    console.log('\nTest user credentials:');
    testUsers.forEach(user => {
      console.log(`Email: ${user.email} | Password: ${user.password} | Role: ${user.role}`);
    });

  } catch (error) {
    console.error('Error seeding users:', error);
  } finally {
    await client.close();
  }
}

seedUsers();