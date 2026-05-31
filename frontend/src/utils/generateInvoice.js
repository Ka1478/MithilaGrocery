// frontend/src/utils/generateInvoice.js
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export const generateInvoice = (order) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();

  // ── Header ─────────────────────────────────────────────────
  doc.setFillColor(22, 163, 74); // green-600
  doc.rect(0, 0, pageWidth, 40, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('ApnaRation', 14, 18);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text('Daily Essentials Delivered Fast', 14, 26);
  doc.text('support@apnaration.com', 14, 33);

  // Invoice label on right
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('INVOICE', pageWidth - 14, 20, { align: 'right' });

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`#${order._id?.slice(-8).toUpperCase()}`, pageWidth - 14, 28, { align: 'right' });
  doc.text(
    new Date(order.createdAt).toLocaleDateString('en-IN', {
      day: 'numeric', month: 'long', year: 'numeric',
    }),
    pageWidth - 14, 35, { align: 'right' }
  );

  // ── Order Info + Delivery Address ──────────────────────────
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('Delivery Address', 14, 52);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(60, 60, 60);
  const addr = order.address;
  if (addr) {
    doc.text(addr.name || '',    14, 60);
    doc.text(addr.address || '', 14, 67);
    doc.text(`${addr.city || ''} — ${addr.pincode || ''}`, 14, 74);
    doc.text(`Phone: ${addr.phone || ''}`, 14, 81);
  }

  // Order status on right
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(0, 0, 0);
  doc.text('Order Details', pageWidth - 80, 52);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(60, 60, 60);
  doc.text(`Status: ${order.status?.toUpperCase()}`,           pageWidth - 80, 60);
  doc.text(`Payment: ${order.paymentMethod?.toUpperCase()}`,   pageWidth - 80, 67);
  doc.text(`Pay Status: ${order.paymentStatus?.toUpperCase()}`,pageWidth - 80, 74);
  if (order.deliveredAt) {
    doc.text(
      `Delivered: ${new Date(order.deliveredAt).toLocaleDateString('en-IN')}`,
      pageWidth - 80, 81
    );
  }

  // ── Items Table ────────────────────────────────────────────
  const tableRows = order.items?.map((item, i) => [
    i + 1,
    item.name,
    item.category || '',
    `₹${item.discountedPrice || item.price}`,
    item.quantity,
    `₹${((item.discountedPrice || item.price) * item.quantity).toFixed(0)}`,
  ]) || [];

  autoTable(doc, {
    startY: 92,
    head: [['#', 'Product', 'Category', 'Unit Price', 'Qty', 'Total']],
    body: tableRows,
    theme: 'striped',
    headStyles: {
      fillColor: [22, 163, 74],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 9,
    },
    bodyStyles: { fontSize: 8.5, textColor: [40, 40, 40] },
    alternateRowStyles: { fillColor: [240, 253, 244] },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' },
      1: { cellWidth: 65 },
      2: { cellWidth: 30 },
      3: { cellWidth: 25, halign: 'right' },
      4: { cellWidth: 15, halign: 'center' },
      5: { cellWidth: 25, halign: 'right' },
    },
  });

  // ── Bill Summary ───────────────────────────────────────────
  const finalY = doc.lastAutoTable.finalY + 8;

  const summaryX = pageWidth - 75;
  doc.setDrawColor(200, 200, 200);
  doc.setLineWidth(0.3);
  doc.line(summaryX - 5, finalY, pageWidth - 14, finalY);

  const rows = [
    ['Subtotal',     `₹${order.subtotal?.toFixed(0) || '0'}`],
    ['Delivery Fee', order.deliveryFee === 0 ? 'FREE' : `₹${order.deliveryFee}`],
    ['Platform Fee', '₹2'],
  ];

  if (order.discount > 0) {
    rows.push([`Coupon (${order.couponCode || ''})`, `-₹${order.discount}`]);
  }

  let rowY = finalY + 8;
  doc.setFontSize(8.5);
  doc.setTextColor(80, 80, 80);
  rows.forEach(([label, value]) => {
    doc.setFont('helvetica', 'normal');
    doc.text(label, summaryX, rowY);
    doc.text(value, pageWidth - 14, rowY, { align: 'right' });
    rowY += 7;
  });

  // Total
  rowY += 2;
  doc.setDrawColor(22, 163, 74);
  doc.setLineWidth(0.5);
  doc.line(summaryX - 5, rowY - 4, pageWidth - 14, rowY - 4);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(0, 0, 0);
  doc.text('TOTAL', summaryX, rowY + 3);
  doc.setTextColor(22, 163, 74);
  doc.text(`₹${order.total?.toFixed(0)}`, pageWidth - 14, rowY + 3, { align: 'right' });

  // ── Footer ─────────────────────────────────────────────────
  const pageHeight = doc.internal.pageSize.getHeight();
  doc.setDrawColor(200, 200, 200);
  doc.setLineWidth(0.3);
  doc.line(14, pageHeight - 25, pageWidth - 14, pageHeight - 25);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(120, 120, 120);
  doc.text('Thank you for shopping with ApnaRation!', pageWidth / 2, pageHeight - 18, { align: 'center' });
  doc.text('For support: support@apnaration.com', pageWidth / 2, pageHeight - 12, { align: 'center' });
  doc.text(`Generated on ${new Date().toLocaleString('en-IN')}`, pageWidth / 2, pageHeight - 6, { align: 'center' });

  // ── Save ───────────────────────────────────────────────────
  doc.save(`ApnaRation_Invoice_${order._id?.slice(-8).toUpperCase()}.pdf`);
};