import { NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

export async function POST(request) {
  try {
    const userRole = request.headers.get('x-user-role');
    
    if (userRole !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized. Admin access required.' },
        { status: 403 }
      );
    }

    const { userId, numberOfLeads, assignmentType } = await request.json();

    if (!userId || !numberOfLeads || numberOfLeads <= 0) {
      return NextResponse.json(
        { error: 'Valid user ID and number of leads are required' },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db('leadmanagement');
    const leadsCollection = db.collection('leads');
    const usersCollection = db.collection('users');

    // Verify user exists
    const user = await usersCollection.findOne({ _id: new ObjectId(userId) });
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Get unassigned leads based on assignment type
    let query = { assignedTo: null };
    
    if (assignmentType === 'oldest') {
      // Assign oldest leads first
      var availableLeads = await leadsCollection
        .find(query)
        .sort({ createdAt: 1 })
        .limit(numberOfLeads)
        .toArray();
    } else {
      // Assign newest leads first (default)
      var availableLeads = await leadsCollection
        .find(query)
        .sort({ createdAt: -1 })
        .limit(numberOfLeads)
        .toArray();
    }

    if (availableLeads.length === 0) {
      return NextResponse.json(
        { error: 'No unassigned leads available' },
        { status: 400 }
      );
    }

    if (availableLeads.length < numberOfLeads) {
      return NextResponse.json(
        { 
          error: `Only ${availableLeads.length} unassigned leads available, but ${numberOfLeads} requested`,
          availableCount: availableLeads.length
        },
        { status: 400 }
      );
    }

    // Get lead IDs to assign
    const leadIds = availableLeads.map(lead => lead._id);

    // Update leads with assignment
    const updateResult = await leadsCollection.updateMany(
      { _id: { $in: leadIds } },
      {
        $set: {
          assignedTo: new ObjectId(userId),
          assignedAt: new Date(),
          updatedAt: new Date()
        }
      }
    );

    return NextResponse.json({
      success: true,
      message: `Successfully assigned ${updateResult.modifiedCount} leads to ${user.name}`,
      assignedCount: updateResult.modifiedCount,
      userName: user.name
    });

  } catch (error) {
    console.error('Assign leads error:', error);
    return NextResponse.json(
      { error: 'Failed to assign leads' },
      { status: 500 }
    );
  }
}