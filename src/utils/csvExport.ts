import { CustomerFeedback, OrderRecord, Product, StudentProfile } from '../types/moveloop';

function escapeCsvCell(value: string | number | boolean | undefined | null): string {
  const str = value === undefined || value === null ? '' : String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function downloadCsvFile(filename: string, headers: string[], rows: Array<Array<string | number | boolean | undefined | null>>) {
  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ];
  const csvContent = '\uFEFF' + lines.join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportStudentsCsv(students: StudentProfile[]) {
  downloadCsvFile(
    `moveloop_students_${new Date().toISOString().slice(0, 10)}.csv`,
    [
      'Student ID',
      'Full Name',
      'University Email',
      'Enrollment Number',
      'Programme',
      'Academic Year',
      'Accommodation Type',
      'Preference',
      'Verification Status',
      'Registered At',
    ],
    students.map((s) => [
      s.id,
      s.fullName,
      s.email,
      s.enrollmentNumber,
      s.programme,
      s.academicYear,
      s.accommodationType,
      s.preference,
      s.verificationStatus,
      s.registeredAt,
    ]),
  );
}

export function exportProductsCsv(products: Product[]) {
  downloadCsvFile(
    `moveloop_products_${new Date().toISOString().slice(0, 10)}.csv`,
    [
      'Product ID',
      'Product Name',
      'Category',
      'Original Price (INR)',
      'Resale Price (INR)',
      'Condition',
      'Seller Name',
      'Seller Programme',
      'Pickup Location',
      'Availability Date',
      'Availability Status',
      'Created At',
    ],
    products.map((p) => [
      p.id,
      p.name,
      p.category,
      p.originalPrice,
      p.resalePrice,
      p.condition,
      p.sellerName,
      p.sellerProgramme,
      p.pickupLocation,
      p.availabilityDate,
      p.availability,
      p.createdAt,
    ]),
  );
}

export function exportOrdersCsv(orders: OrderRecord[]) {
  downloadCsvFile(
    `moveloop_orders_${new Date().toISOString().slice(0, 10)}.csv`,
    [
      'Order ID',
      'Reference Number',
      'Item Type',
      'Item Name',
      'Category',
      'Buyer Name',
      'Buyer Enrollment',
      'Seller Name',
      'Transaction Value (INR)',
      'Handover Method',
      'Handover Date',
      'Pickup Location',
      'Status',
      'Created At',
      'Completed At',
    ],
    orders.map((o) => [
      o.id,
      o.referenceNumber,
      o.itemType,
      o.itemName,
      o.itemCategory,
      o.buyerName,
      o.buyerEnrollment,
      o.sellerName,
      o.transactionValue,
      o.handoverMethod,
      o.handoverDate,
      o.pickupLocation,
      o.status,
      o.createdAt,
      o.completedAt || '',
    ]),
  );
}

export function exportTransactionsCommissionCsv(orders: OrderRecord[]) {
  const completedOrAll = orders.filter((o) => o.status === 'Completed');
  downloadCsvFile(
    `moveloop_transactions_commission_${new Date().toISOString().slice(0, 10)}.csv`,
    [
      'Reference Number',
      'Item Name',
      'Status (Simulated)',
      'Completed At',
      'Gross Transaction Value (INR)',
      'Commission Rate',
      'MoveLoop Commission Revenue (INR)',
      'Estimated Variable Cost (INR)',
      'Net Contribution (INR)',
    ],
    completedOrAll.map((o) => [
      o.referenceNumber,
      o.itemName,
      o.status,
      o.completedAt || o.createdAt,
      o.transactionValue,
      '8%',
      o.commissionAmount,
      o.variableCost,
      o.contributionMargin,
    ]),
  );
}

export function exportFeedbackCsv(feedbacks: CustomerFeedback[]) {
  downloadCsvFile(
    `moveloop_customer_feedback_${new Date().toISOString().slice(0, 10)}.csv`,
    [
      'Feedback ID',
      'Order Reference',
      'Item Name',
      'Student Name',
      'Overall Rating (1-5)',
      'Quality Rating (1-5)',
      'Affordability Rating (1-5)',
      'Convenience Rating (1-5)',
      'Would Recommend',
      'Written Feedback',
      'Submitted At',
    ],
    feedbacks.map((f) => [
      f.id,
      f.orderReference,
      f.itemName,
      f.studentName,
      f.overallRating,
      f.qualityRating,
      f.affordabilityRating,
      f.convenienceRating,
      f.wouldRecommend,
      f.writtenFeedback,
      f.createdAt,
    ]),
  );
}
