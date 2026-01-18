# Excel Upload Instructions

## Required Columns

Your Excel file must contain the following columns (case-insensitive):

### Required Fields:
- **Name** - Full name of the lead (required)
- **Calling Number** - Primary phone number (required)

### Optional Fields:
- **WhatsApp Number** - WhatsApp contact number
- **Course Interested** - Course the lead is interested in
- **Comment** - Any additional notes or comments
- **Lead By** - Source of the lead (e.g., Facebook Ad, Google Search, Referral)

## Column Name Variations

The system accepts various column name formats:

- **Name**: "Name", "Full Name", "Student Name"
- **Calling Number**: "Calling Number", "Phone", "Mobile", "Contact", "Phone Number"
- **WhatsApp Number**: "WhatsApp Number", "WhatsApp", "WA Number"
- **Course Interested**: "Course Interested", "Course", "Interested Course"
- **Comment**: "Comment", "Comments", "Note", "Notes"
- **Lead By**: "Lead By", "Source", "Referred By", "Lead Source"

## File Format

- Supported formats: `.xls` and `.xlsx`
- First row should contain column headers
- Data should start from the second row

## Sample Data

| Name | Calling Number | WhatsApp Number | Course Interested | Comment | Lead By |
|------|----------------|-----------------|-------------------|---------|---------|
| John Doe | +91 9876543210 | +91 9876543210 | Web Development | Interested in full stack course | Facebook Ad |
| Jane Smith | 9876543211 | 9876543211 | Data Science | Looking for weekend batch | Google Search |

## Validation Rules

- Name and Calling Number are mandatory
- Phone numbers should be 10-15 digits
- Empty rows will be skipped
- Invalid data will show validation errors with row numbers

## Tips

1. Remove any extra formatting from phone numbers
2. Ensure no merged cells in the Excel file
3. Keep column headers in the first row
4. Test with a small file first (5-10 leads)