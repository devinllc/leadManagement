import { MongoClient } from 'mongodb';
import bcrypt from 'bcryptjs';

const uri = 'mongodb+srv://incrypto09:VcFzmdvSgSbqHx5m@transcoding.jcngo.mongodb.net/?retryWrites=true&w=majority&appName=transcoding';

async function seedAdmin() {
  const client = new MongoClient(uri);
  
  try {
    await client.connect();
    const db = client.db('leadmanagement');
    const users = db.collection('users');

    // Check if admin already exists
    const existingAdmin = await users.findOne({ email: 'admin@leadmanagement.com' });
    
    if (existingAdmin) {
      console.log('Admin user already exists');
      return;
    }

    // Create admin user
    const hashedPassword = await bcrypt.hash('admin123', 12);
    
    const adminUser = {
      name: 'Admin User',
      email: 'admin@leadmanagement.com',
      password: hashedPassword,
      role: 'admin',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const result = await users.insertOne(adminUser);
    console.log('Admin user created successfully:', result.insertedId);
    console.log('Login credentials:');
    console.log('Email: admin@leadmanagement.com');
    console.log('Password: admin123');

  } catch (error) {
    console.error('Error seeding admin:', error);
  } finally {
    await client.close();
  }
}

seedAdmin();