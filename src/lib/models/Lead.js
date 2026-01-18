// Lead model schema and validation
export const LeadStatus = {
  NEW: 'new',
  FOLLOW_UP: 'follow-up',
  CONVERTED: 'converted',
  LOST: 'lost'
};

export const validateLead = (leadData) => {
  const errors = [];
  
  // Required fields
  if (!leadData.name || leadData.name.trim() === '') {
    errors.push('Name is required');
  }
  
  if (!leadData.callingNumber || leadData.callingNumber.trim() === '') {
    errors.push('Calling number is required');
  }
  
  // Validate phone numbers (basic validation)
  const phoneRegex = /^[\+]?[0-9\s\-\(\)]{10,15}$/;
  
  if (leadData.callingNumber && !phoneRegex.test(leadData.callingNumber.replace(/\s/g, ''))) {
    errors.push('Invalid calling number format');
  }
  
  if (leadData.whatsappNumber && !phoneRegex.test(leadData.whatsappNumber.replace(/\s/g, ''))) {
    errors.push('Invalid WhatsApp number format');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

export const createLeadObject = (data, uploadedBy) => {
  return {
    name: data.name?.trim() || '',
    callingNumber: data.callingNumber?.toString().trim() || '',
    whatsappNumber: data.whatsappNumber?.toString().trim() || '',
    courseInterested: data.courseInterested?.trim() || '',
    comment: data.comment?.trim() || '',
    leadBy: data.leadBy?.trim() || '',
    status: LeadStatus.NEW,
    assignedTo: null,
    assignedAt: null,
    remarks: '',
    uploadedBy: uploadedBy,
    createdAt: new Date(),
    updatedAt: new Date()
  };
};