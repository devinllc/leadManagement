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

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page')) || 1;
    const limit = parseInt(searchParams.get('limit')) || 10;
    const skip = (page - 1) * limit;

    const client = await clientPromise;
    const db = client.db('leadmanagement');
    const leadsCollection = db.collection('leads');

    // Get total count
    const totalLeads = await leadsCollection.countDocuments();
    
    // Get leads with pagination
    const leads = await leadsCollection
      .find({})
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .toArray();

    // Convert ObjectId to string for JSON serialization
    const serializedLeads = leads.map(lead => ({
      ...lead,
      _id: lead._id.toString()
    }));

    return NextResponse.json({
      leads: serializedLeads,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalLeads / limit),
        totalLeads,
        hasNext: page < Math.ceil(totalLeads / limit),
        hasPrev: page > 1
      }
    });

  } catch (error) {
    console.error('Get leads error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch leads' },
      { status: 500 }
    );
  }
}