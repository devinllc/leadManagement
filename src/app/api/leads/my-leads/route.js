import { NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';

export async function GET(request) {
  try {
    const userId = request.headers.get('x-user-id');
    const userRole = request.headers.get('x-user-role');
    
    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page')) || 1;
    const limit = parseInt(searchParams.get('limit')) || 10;
    const skip = (page - 1) * limit;

    const client = await clientPromise;
    const db = client.db('leadmanagement');
    const leadsCollection = db.collection('leads');

    // Build query based on user role
    let query = {};
    if (userRole === 'user') {
      // Regular users can only see their assigned leads
      query = { assignedTo: new ObjectId(userId) };
    } else if (userRole === 'admin') {
      // Admins can see all leads (but this endpoint is mainly for users)
      query = {};
    }

    // Get total count
    const totalLeads = await leadsCollection.countDocuments(query);
    
    // Get leads with pagination
    const leads = await leadsCollection
      .find(query)
      .sort({ assignedAt: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .toArray();

    // Convert ObjectId to string for JSON serialization
    const serializedLeads = leads.map(lead => ({
      ...lead,
      _id: lead._id.toString(),
      assignedTo: lead.assignedTo?.toString()
    }));

    // Get status counts for the user
    const statusStats = await leadsCollection.aggregate([
      { $match: query },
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
      leads: serializedLeads,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalLeads / limit),
        totalLeads,
        hasNext: page < Math.ceil(totalLeads / limit),
        hasPrev: page > 1
      },
      statusCounts
    });

  } catch (error) {
    console.error('Get my leads error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch leads' },
      { status: 500 }
    );
  }
}