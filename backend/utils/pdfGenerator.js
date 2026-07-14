import PDFDocument from 'pdfkit';

/**
 * Generates a styled prescription PDF and writes it directly to the response stream.
 * @param {PDFDocument} doc - PDFKit document instance
 * @param {Object} prescription - The prescription object
 * @param {Object} patient - User object of patient
 * @param {Object} doctor - User object of doctor
 */
export const buildPrescriptionPDF = (res, prescription, patient, doctor, docDetails) => {
  const doc = new PDFDocument({ margin: 50, size: 'A4' });

  // Stream PDF to HTTP response
  doc.pipe(res);

  // Header / Letterhead
  doc.fillColor('#0d9488') // Teal theme
     .fontSize(24)
     .text('HMS HOSPITAL', { align: 'center', bold: true });
  doc.fontSize(10)
     .fillColor('#475569') // Slate color
     .text('123 Health Ave, Wellness City, HW 54321 | Tel: +1 (555) 019-2834', { align: 'center' })
     .moveDown();

  // Horizontal Rule
  doc.moveTo(50, 100)
     .lineTo(545, 100)
     .strokeColor('#e2e8f0')
     .stroke();

  doc.moveDown(2);

  // Layout metadata
  const docName = `Dr. ${doctor.firstName} ${doctor.lastName}`;
  const docDept = docDetails ? docDetails.department : 'General Physician';
  const patName = `${patient.firstName} ${patient.lastName}`;
  const patEmail = patient.email;
  const prescDate = new Date(prescription.date).toLocaleDateString();

  // Doctor Details (Left Column)
  doc.fillColor('#0f172a').fontSize(12).text('DOCTOR DETAILS', 50, 120, { underline: true });
  doc.fontSize(10).fillColor('#334155');
  doc.text(`Name: ${docName}`);
  doc.text(`Specialization: ${docDept}`);
  doc.text(`Email: ${doctor.email}`);

  // Patient Details (Right Column)
  doc.fillColor('#0f172a').fontSize(12).text('PATIENT DETAILS', 300, 120, { underline: true });
  doc.fontSize(10).fillColor('#334155');
  doc.text(`Name: ${patName}`);
  doc.text(`Email: ${patEmail}`);
  doc.text(`Date of Issue: ${prescDate}`);

  doc.moveDown(3);

  // Rx Symbol
  doc.fontSize(28)
     .fillColor('#0d9488')
     .text('Rx', 50, 200, { bold: true })
     .moveDown();

  // Medicines Table Header
  let currentY = 240;
  doc.rect(50, currentY, 495, 20).fill('#f1f5f9');
  doc.fillColor('#0f172a')
     .fontSize(10)
     .text('Medicine Name', 60, currentY + 5, { bold: true })
     .text('Dosage', 240, currentY + 5, { bold: true })
     .text('Duration', 380, currentY + 5, { bold: true });
  
  currentY += 20;

  // Medicines List
  doc.fillColor('#334155');
  prescription.medicines.forEach((med, i) => {
    // Draw row background for alternating lines
    if (i % 2 === 1) {
      doc.rect(50, currentY, 495, 20).fill('#f8fafc');
    }
    
    doc.fillColor('#334155')
       .text(med.name, 60, currentY + 5)
       .text(med.dosage, 240, currentY + 5)
       .text(med.duration, 380, currentY + 5);

    if (med.notes) {
      currentY += 20;
      doc.fillColor('#64748b').fontSize(8).text(`Instructions: ${med.notes}`, 70, currentY + 3);
      currentY += 15;
    } else {
      currentY += 20;
    }
  });

  currentY += 20;

  // Additional Notes
  if (prescription.additionalNotes) {
    doc.fillColor('#0f172a').fontSize(11).text('Additional Notes:', 50, currentY, { bold: true });
    doc.fillColor('#334155').fontSize(10).text(prescription.additionalNotes, 50, currentY + 15, { width: 495 });
    currentY += 60;
  }

  // Footer / Signature
  doc.moveTo(50, 720)
     .lineTo(545, 720)
     .strokeColor('#cbd5e1')
     .stroke();

  doc.fillColor('#94a3b8')
     .fontSize(8)
     .text('This is a system generated digital prescription document.', 50, 730, { align: 'center' });

  doc.end();
};
