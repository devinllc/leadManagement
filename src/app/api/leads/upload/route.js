import { NextResponse } from 'next/server';
import * as XLSX from 'xlsx';
import clientPromise from '@/lib/mongodb';
import { validateLead, createLeadObject } from '@/lib/models/Lead';

export async function POST(request) {
  try {
    // Check if user is admin
    const userRole = request.headers.get('x-user-role');
    const userId = request.headers.get('x-user-id');
    
    if (userRole !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized. Admin access required.' },
        { status: 403 }
      );
    }

    const formData = await request.formData();
    const file = formData.get('file');

    if (!file) {
      return NextResponse.json(
        { error: 'No file uploaded' },
        { status: 400 }
      );
    }

    // Check file type
    const allowedTypes = [
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    ];
    
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: 'Invalid file type. Please upload .xls or .xlsx file.' },
        { status: 400 }
      );
    }

    // Read file buffer
    const buffer = Buffer.from(await file.arrayBuffer());
    
    // Parse Excel file
    const workbook = XLSX.read(buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    
    // Convert to JSON
    const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
    
    if (jsonData.length < 2) {
      return NextResponse.json(
        { error: 'Excel file must contain at least a header row and one data row' },
        { status: 400 }
      );
    }

    // Get headers (first row)
    const headers = jsonData[0];
    const dataRows = jsonData.slice(1);

    // Map headers to expected fields (case insensitive)
    const headerMap = {};
    const expectedFields = {
      'name': ['name', 'full name', 'student name'],
      'callingNumber': ['calling number', 'phone', 'mobile', 'contact', 'phone number'],
      'whatsappNumber': ['whatsapp number', 'whatsapp', 'wa number'],
      'courseInterested': ['course interested', 'course', 'interested course'],
      'comment': ['comment', 'comments', 'note', 'notes'],
      'leadBy': ['lead by', 'source', 'referred by', 'lead source']
    };

    // Create header mapping
    headers.forEach((header, index) => {
      const normalizedHeader = header?.toString().toLowerCase().trim();
      
      for (const [field, variations] of Object.entries(expectedFields)) {
        if (variations.includes(normalizedHeader)) {
          headerMap[field] = index;
          break;
        }
      }
    });

    // Validate that required headers exist
    if (!headerMap.name) {
      return NextResponse.json(
        { error: 'Required column "Name" not found in Excel file' },
        { status: 400 }
      );
    }
    
    if (!headerMap.callingNumber) {
      return NextResponse.json(
        { error: 'Required column "Calling Number" not found in Excel file' },
        { status: 400 }
      );
    }

    // Process data rows
    const leads = [];
    const errors = [];
    
    dataRows.forEach((row, index) => {
      const rowNumber = index + 2; // +2 because we start from row 2 (after header)
      
      // Skip empty rows
      if (!row || row.every(cell => !cell || cell.toString().trim() === '')) {
        return;
      }
      
      const leadData = {
        name: row[headerMap.name] || '',
        callingNumber: row[headerMap.callingNumber] || '',
        whatsappNumber: row[headerMap.whatsappNumber] || '',
        courseInterested: row[headerMap.courseInterested] || '',
        comment: row[headerMap.comment] || '',
        leadBy: row[headerMap.leadBy] || ''
      };

      // Validate lead data
      const validation = validateLead(leadData);
      
      if (!validation.isValid) {
        errors.push({
          row: rowNumber,
          errors: validation.errors
        });
      } else {
        leads.push(createLeadObject(leadData, userId));
      }
    });

    // If there are validation errors, return them
    if (errors.length > 0) {
      return NextResponse.json({
        error: 'Validation errors found',
        validationErrors: errors,
        totalRows: dataRows.length,
        validRows: leads.length,
        errorRows: errors.length
      }, { status: 400 });
    }

    // Insert leads into database
    const client = await clientPromise;
    const db = client.db('leadmanagement');
    const leadsCollection = db.collection('leads');

    const result = await leadsCollection.insertMany(leads);

    return NextResponse.json({
      success: true,
      message: `Successfully uploaded ${result.insertedCount} leads`,
      totalProcessed: dataRows.length,
      inserted: result.insertedCount,
      headers: headers
    });

  } catch (error) {
    console.error('Excel upload error:', error);
    return NextResponse.json(
      { error: 'Failed to process Excel file' },
      { status: 500 }
    );
  }
}