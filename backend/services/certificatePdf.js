/**
 * Server-side Print-Ready A4 Landscape PDF Certificate Generator
 * Uses PDFKit + QRCode to generate official verifiable AMR L1 Operator Certificates.
 */
import PDFDocument from 'pdfkit';
import QRCode from 'qrcode';

export async function generateCertificatePdfBuffer(cert, verifyUrl, settings) {
  const qrDataUrl = await QRCode.toDataURL(verifyUrl, {
    width: 180,
    margin: 1,
    color: { dark: '#141923', light: '#FFFFFF' },
  });
  const qrBuffer = Buffer.from(qrDataUrl.split(',')[1], 'base64');

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: 'A4',
      layout: 'landscape',
      margin: 0,
      info: {
        Title: `AMR L1 Operator Certification - ${cert.learner_name}`,
        Author: cert.issuing_organization,
        Subject: `Certificate ID ${cert.certificate_code}`,
      },
    });

    const chunks = [];
    doc.on('data', (c) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const W = doc.page.width; // 841.89
    const H = doc.page.height; // 595.28

    // Crisp off-white background
    doc.rect(0, 0, W, H).fill('#FAFBFD');

    // Top dark charcoal header bar (GreyOrange industrial theme)
    doc.rect(0, 0, W, 92).fill('#141923');
    // Signature GreyOrange orange stripe
    doc.rect(0, 92, W, 6).fill('#F26522');

    // Outer double border frame
    doc.lineWidth(2).strokeColor('#1C2434').rect(24, 24, W - 48, H - 48).stroke();
    doc.lineWidth(0.75).strokeColor('#CBD5E1').rect(32, 110, W - 64, H - 142).stroke();

    // Header brand text
    doc
      .fillColor('#F26522')
      .font('Helvetica-Bold')
      .fontSize(12)
      .text('INDUSTRIAL ROBOTICS & WAREHOUSE AUTOMATION', 48, 34, { characterSpacing: 1.5 });
    doc
      .fillColor('#FFFFFF')
      .font('Helvetica-Bold')
      .fontSize(22)
      .text(cert.issuing_organization || 'Industrial Robotics Training Academy', 48, 52);

    // Status pill in top-right
    const isRevoked = cert.status === 'revoked';
    doc
      .roundedRect(W - 185, 36, 135, 30, 4)
      .fill(isRevoked ? '#DC2626' : '#16A34A');
    doc
      .fillColor('#FFFFFF')
      .font('Helvetica-Bold')
      .fontSize(11)
      .text(isRevoked ? 'STATUS: REVOKED' : 'STATUS: VERIFIED', W - 185, 45, {
        width: 135,
        align: 'center',
      });

    // Main Certificate Title
    doc
      .fillColor('#F26522')
      .font('Helvetica-Bold')
      .fontSize(12)
      .text('CERTIFICATE OF INDUSTRIAL COMPETENCY', 0, 132, { align: 'center', characterSpacing: 2 });

    doc
      .fillColor('#141923')
      .font('Helvetica-Bold')
      .fontSize(30)
      .text('AMR L1 OPERATOR CERTIFICATION', 0, 152, { align: 'center' });

    doc
      .fillColor('#475569')
      .font('Helvetica')
      .fontSize(13)
      .text('This certifies that the operator named below has successfully completed all 10 training modules,', 0, 198, {
        align: 'center',
      })
      .text('mandatory industrial safety checkpoints, practical competency tasks, and the final examination.', 0, 216, {
        align: 'center',
      });

    // Learner Full Name
    doc
      .fillColor('#141923')
      .font('Helvetica-Bold')
      .fontSize(34)
      .text(cert.learner_name, 60, 250, { width: W - 120, align: 'center' });

    // Orange accent underline under learner name
    doc.moveTo(W / 2 - 170, 294).lineTo(W / 2 + 170, 294).lineWidth(2.5).strokeColor('#F26522').stroke();

    // Metrics strip box
    const boxY = 318;
    doc.roundedRect(68, boxY, W - 136, 72, 6).fill('#F1F5F9').strokeColor('#CBD5E1').lineWidth(1).stroke();

    const cols = [
      { label: 'CERTIFICATE ID', value: cert.certificate_code },
      { label: 'COMPLETION DATE', value: new Date(cert.issued_at).toISOString().slice(0, 10) },
      { label: 'FINAL EXAM SCORE', value: `${Number(cert.final_score).toFixed(1)}% (PASS)` },
      { label: 'TRAINING DURATION', value: `${Math.max(15, Number(cert.training_minutes || 45))} mins` },
    ];
    const colW = (W - 136) / cols.length;
    cols.forEach((col, i) => {
      const cx = 68 + i * colW;
      doc.fillColor('#64748B').font('Helvetica-Bold').fontSize(9).text(col.label, cx, boxY + 14, {
        width: colW,
        align: 'center',
        characterSpacing: 1,
      });
      doc.fillColor('#141923').font('Helvetica-Bold').fontSize(13).text(col.value, cx, boxY + 34, {
        width: colW,
        align: 'center',
      });
    });

    // Bottom Signatory + QR Code Verification Block
    const footerY = 432;

    // Left: Authorized Signatory
    doc.moveTo(76, footerY + 46).lineTo(290, footerY + 46).lineWidth(1).strokeColor('#334155').stroke();
    doc
      .fillColor('#141923')
      .font('Helvetica-BoldOblique')
      .fontSize(16)
      .text(settings?.signatory_name || 'Director of Robotics Operations', 76, footerY + 20, { width: 214 });
    doc
      .fillColor('#475569')
      .font('Helvetica-Bold')
      .fontSize(10)
      .text(settings?.signatory_title || 'Authorized Training Signatory', 76, footerY + 54);
    doc
      .fillColor('#64748B')
      .font('Helvetica')
      .fontSize(9)
      .text('AMR L1 Safety & Operations Program', 76, footerY + 68);

    // Center: Verification URL note
    doc
      .fillColor('#334155')
      .font('Helvetica-Bold')
      .fontSize(10)
      .text('ONLINE CREDENTIAL VERIFICATION', 320, footerY + 14, { width: 310, align: 'center' });
    doc
      .fillColor('#2563EB')
      .font('Helvetica')
      .fontSize(9.5)
      .text(verifyUrl, 320, footerY + 32, { width: 310, align: 'center', link: verifyUrl });
    doc
      .fillColor('#64748B')
      .font('Helvetica')
      .fontSize(8.5)
      .text('Scan the QR code or visit the verification portal to confirm credential authenticity and live status.', 320, footerY + 52, {
        width: 310,
        align: 'center',
      });

    // Right: QR Code
    doc.image(qrBuffer, W - 166, footerY - 6, { width: 92, height: 92 });
    doc
      .fillColor('#475569')
      .font('Helvetica-Bold')
      .fontSize(8)
      .text('SCAN TO VERIFY', W - 166, footerY + 89, { width: 92, align: 'center' });

    // Bottom creator attribution strip
    doc
      .fillColor('#64748B')
      .font('Helvetica-Bold')
      .fontSize(8.5)
      .text('Platform Created by Toshit Kumar', 0, H - 38, { align: 'center' });

    doc.end();
  });
}
