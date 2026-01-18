import { NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

// Update user (Admin only)
export async function PUT(request, { params }) {
  try {
    const userRole = request.headers.get('x-user-role');
    const currentUserId = request.headers.get('x-user-id');
    const { id } = params;
    
    if (userRole !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized. Admin access required.' },
        { status: 403 }
      );
    }

    const { name, email, role, isActive } = await request.json();

    if (!['admin', 'user', 'manager'].includes(role)) {
      return NextResponse.json(
        { error: 'Role must be admin, user, or manager' },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db('leadmanagement');
    const users = db.collection('users');

    // Check if user exists
    const user = await users.findOne({ _id: new ObjectId(id) });
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Prevent admin from deactivating themselves
    if (currentUserId === id && isActive === false) {
      return NextResponse.json(
        { error: 'You cannot deactivate your own account' },
        { status: 400 }
      );
    }

    // Check if email is already taken by another user
    if (email && email !== user.email) {
      const existingUser = await users.findOne({ 
        email: email.toLowerCase(),
        _id: { $ne: new ObjectId(id) }
      });
      if (existingUser) {
        return NextResponse.json(
          { error: 'Email is already taken by another user' },
          { status: 400 }
        );
      }
    }

    // Build update object
    const updateData = {
      updatedAt: new Date()
    };

    if (name) updateData.name = name.trim();
    if (email) updateData.email = email.toLowerCase().trim();
    if (role) updateData.role = role;
    if (isActive !== undefined) updateData.isActive = isActive;

    // Update user
    const result = await users.updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData }
    );

    if (result.modifiedCount === 0) {
      return NextResponse.json(
        { error: 'No changes made to user' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'User updated successfully'
    });

  } catch (error) {
    console.error('Update user error:', error);
    return NextResponse.json(
      { error: 'Failed to update user' },
      { status: 500 }
    );
  }
}

// Delete user (Admin only)
export async function DELETE(request, { params }) {
  try {
    const userRole = request.headers.get('x-user-role');
    const currentUserId = request.headers.get('x-user-id');
    const { id } = params;
    
    if (userRole !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized. Admin access required.' },
        { status: 403 }
      );
    }

    // Prevent admin from deleting themselves
    if (currentUserId === id) {
      return NextResponse.json(
        { error: 'You cannot delete your own account' },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db('leadmanagement');
    const users = db.collection('users');
    const leads = db.collection('leads');

    // Check if user exists
    const user = await users.findOne({ _id: new ObjectId(id) });
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Check if user has assigned leads
    const assignedLeads = await leads.countDocuments({ assignedTo: new ObjectId(id) });
    if (assignedLeads > 0) {
      return NextResponse.json(
        { error: `Cannot delete user. They have ${assignedLeads} assigned leads. Please reassign or unassign leads first.` },
        { status: 400 }
      );
    }

    // Delete user
    const result = await users.deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { error: 'Failed to delete user' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'User deleted successfully'
    });

  } catch (error) {
    console.error('Delete user error:', error);
    return NextResponse.json(
      { error: 'Failed to delete user' },
      { status: 500 }
    );
  }
}