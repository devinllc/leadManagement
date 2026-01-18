import { NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'mongodb';
import { LeadStatus } from '@/lib/models/Lead';

export async function PUT(request, { params }) {
  try {
    const userId = request.headers.get('x-user-id');
    const userRole = request.headers.get('x-user-role');
    const { id } = params;
    
    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { status, remarks } = await request.json();

    // Validate status
    const validStatuses = Object.values(LeadStatus);
    if (status && !validStatuses.includes(status)) {
      return NextResponse.json(
        { error: 'Invalid status' },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db('leadmanagement');
    const leadsCollection = db.collection('leads');

    // Check if lead exists and user has permission
    const lead = await leadsCollection.findOne({ _id: new ObjectId(id) });
    
    if (!lead) {
      return NextResponse.json(
        { error: 'Lead not found' },
        { status: 404 }
      );
    }

    // Check permissions
    if (userRole === 'user' && lead.assignedTo?.toString() !== userId) {
      return NextResponse.json(
        { error: 'You can only update leads assigned to you' },
        { status: 403 }
      );
    }

    // Build update object
    const updateData = {
      updatedAt: new Date()
    };

    if (status) {
      updateData.status = status;
    }

    if (remarks !== undefined) {
      updateData.remarks = remarks;
    }

    // Update lead
    const result = await leadsCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData }
    );

    if (result.modifiedCount === 0) {
      return NextResponse.json(
        { error: 'Failed to update lead' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Lead updated successfully'
    });

  } catch (error) {
    console.error('Update lead error:', error);
    return NextResponse.json(
      { error: 'Failed to update lead' },
      { status: 500 }
    );
  }
}