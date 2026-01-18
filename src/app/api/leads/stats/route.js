import { NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';

export async function GET(request) {
  try {
    const userRole = request.headers.get('x-user-role');
    
    if (userRole !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized. Admin access required.' },
        { status: 403 }
      );
    }

    const client = await clientPromise;
    const db = client.db('leadmanagement');
    const leadsCollection = db.collection('leads');

    // Get total leads count
    const totalLeads = await leadsCollection.countDocuments();
    
    // Get assigned leads count
    const assignedLeads = await leadsCollection.countDocuments({
      assignedTo: { $ne: null }
    });
    
    // Get unassigned leads count
    const unassignedLeads = totalLeads - assignedLeads;
    
    // Get leads by status
    const statusStats = await leadsCollection.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]).toArray();

    const statusCounts = {
      new: 0,
      'follow-up': 0,
      converted: 0,
      lost: 0
    };

    statusStats.forEach(stat => {
      statusCounts[stat._id] = stat.count;
    });

    return NextResponse.json({
      totalLeads,
      assignedLeads,
      unassignedLeads,
      statusCounts
    });

  } catch (error) {
    console.error('Stats error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch statistics' },
      { status: 500 }
    );
  }
}