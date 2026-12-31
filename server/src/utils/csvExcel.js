import XLSX from 'xlsx';

const HEADER_ALIASES = {
  fullname: 'fullName',
  'full name': 'fullName',
  name: 'fullName',
  'recipient name': 'fullName',
  designation: 'designation',
  role: 'designation',
  title: 'designation',
  organisation: 'organisation',
  organization: 'organisation',
  'organisation / institution': 'organisation',
  'organization / institution': 'organisation',
  'organisation/institution': 'organisation',
  'organization/institution': 'organisation',
  institution: 'organisation',
  company: 'organisation',
  message: 'message',
  'personalised message': 'message',
  'personalized message': 'message',
  'greeting message': 'message'
};

export function normalizeCellValue(val) {
  if (val === null || val === undefined) return '';
  return String(val).replace(/\r\n/g, '\n').trim();
}

export function normalizeHeaderKey(header) {
  const cleaned = String(header || '')
    .toLowerCase()
    .replace(/[\ufeff]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return HEADER_ALIASES[cleaned] || null;
}

/**
 * Parses a CSV, XLSX, or XLS buffer into normalized recipient row objects.
 */
export function parseRecipientSpreadsheet(buffer) {
  const workbook = XLSX.read(buffer, { type: 'buffer', cellDates: false });
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) {
    throw new Error('The uploaded file does not contain any sheets.');
  }

  const sheet = workbook.Sheets[firstSheetName];
  const rawMatrix = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });

  if (!rawMatrix.length) {
    throw new Error('The uploaded file is empty.');
  }

  const rawHeaders = rawMatrix[0].map((h) => String(h || ''));
  const mappedHeaders = rawHeaders.map(normalizeHeaderKey);

  if (!mappedHeaders.includes('fullName')) {
    throw new Error(
      'Missing required "Full Name" column. Please use the downloadable NewsPercent import template.'
    );
  }

  const rows = [];
  for (let i = 1; i < rawMatrix.length; i++) {
    const rawRow = rawMatrix[i];
    if (!rawRow || rawRow.every((cell) => normalizeCellValue(cell) === '')) {
      continue;
    }

    const rowObj = {
      rowNumber: i + 1,
      fullName: '',
      designation: '',
      organisation: '',
      message: ''
    };

    for (let col = 0; col < mappedHeaders.length; col++) {
      const targetKey = mappedHeaders[col];
      if (!targetKey) continue;
      rowObj[targetKey] = normalizeCellValue(rawRow[col]);
    }

    rows.push(rowObj);
  }

  return rows;
}

const TEMPLATE_HEADERS = [
  'Full Name',
  'Designation',
  'Organisation / Institution',
  'Personalised Message'
];

const TEMPLATE_SAMPLES = [
  [
    'Dr. Ramesh Kumar',
    'Professor',
    'VIET',
    'Thank you for your mentorship and encouragement throughout the year. Wishing you a joyful and fulfilling 2027.'
  ],
  [
    'Mr. Suresh',
    'Business Partner',
    'Horizon Media Collective',
    ''
  ],
  [
    'Ms. Priya',
    'Entrepreneur',
    'Kala Studio',
    'May 2027 bring remarkable milestones and continued success to you and your team.'
  ]
];

export function buildTemplateCsv() {
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet([TEMPLATE_HEADERS, ...TEMPLATE_SAMPLES]);
  XLSX.utils.book_append_sheet(wb, ws, 'Recipients');
  return XLSX.write(wb, { type: 'buffer', bookType: 'csv' });
}

export function buildTemplateXlsx() {
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet([TEMPLATE_HEADERS, ...TEMPLATE_SAMPLES]);
  ws['!cols'] = [{ wch: 24 }, { wch: 22 }, { wch: 28 }, { wch: 52 }];
  XLSX.utils.book_append_sheet(wb, ws, 'Recipients');
  return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
}
