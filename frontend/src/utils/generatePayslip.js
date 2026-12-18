import { jsPDF } from "jspdf";

import { autoTable } from "jspdf-autotable";

import numberToWords from "./numberToWords";

import {
  formatMonth,
  formatPaymentDate,
} from "./payrollCalculation";

// Format Amount for PDF

function formatAmount(amount) {

  return "INR " + Number(amount).toLocaleString("en-IN");

}

// Generate Salary Slip

function generatePayslip(employee, month) {

  if (employee.paymentStatus !== "Paid") {

    throw new Error(
      "Please process the salary before generating a payslip."
    );

  }

  const doc = new jsPDF({

    orientation: "portrait",

    unit: "mm",

    format: "a4",

  });

  const salary = employee.salaryDetails;

  const pageWidth = doc.internal.pageSize.getWidth();

  const pageHeight = doc.internal.pageSize.getHeight();

  const primaryColor = [15, 35, 75];

  const blueColor = [37, 99, 235];

  const textColor = [30, 41, 59];

  const grayColor = [100, 116, 139];

  // PDF Metadata

  doc.setProperties({

    title: `Sample Payslip - ${employee.name}`,

    subject: "Training Project Salary Slip",

    author: "TeamDesk Training Project",

  });

  // Page Border

  doc.setDrawColor(210, 220, 235);

  doc.setLineWidth(0.4);

  doc.rect(

    10,

    10,

    pageWidth - 20,

    pageHeight - 20

  );

  // Header Background

  doc.setFillColor(...primaryColor);

  doc.rect(10, 10, 190, 36, "F");

  // Brand Initials

  doc.setFillColor(...blueColor);

  doc.roundedRect(17, 17, 23, 22, 4, 4, "F");

  doc.setFont("helvetica", "bold");

  doc.setFontSize(17);

  doc.setTextColor(255, 255, 255);

  doc.text("VN", 28.5, 30, {

    align: "center",

  });

  // Company Name

  doc.setFont("helvetica", "bold");

  doc.setFontSize(16);

  doc.setTextColor(255, 255, 255);

  doc.text(

    "VividNex Innovations Private Limited",

    46,

    24

  );

  // Company Location

  doc.setFont("helvetica", "normal");

  doc.setFontSize(10);

  doc.setTextColor(203, 213, 225);

  doc.text(

    "Pune, Maharashtra, India",

    46,

    31

  );

  doc.setFontSize(9);

  doc.text(

    "TeamDesk | HR Management System",

    46,

    38

  );

  // Training Project Label

  doc.setFillColor(239, 246, 255);

  doc.rect(10, 46, 190, 9, "F");

  doc.setFont("helvetica", "bold");

  doc.setFontSize(9);

  doc.setTextColor(...blueColor);

  doc.text(

    "SAMPLE - TRAINING PROJECT - NOT AN OFFICIAL PAYSLIP",

    pageWidth / 2,

    52,

    { align: "center" }

  );

  // Payslip Heading

  doc.setTextColor(...primaryColor);

  doc.setFont("helvetica", "bold");

  doc.setFontSize(17);

  doc.text(

    "SALARY SLIP",

    pageWidth / 2,

    66,

    { align: "center" }

  );

  doc.setFont("helvetica", "normal");

  doc.setFontSize(11);

  doc.setTextColor(...grayColor);

  doc.text(

    `Salary for ${formatMonth(month)}`,

    pageWidth / 2,

    73,

    { align: "center" }

  );

  // Employee Information Heading

  doc.setFillColor(241, 245, 249);

  doc.roundedRect(16, 80, 178, 10, 2, 2, "F");

  doc.setFont("helvetica", "bold");

  doc.setFontSize(11);

  doc.setTextColor(...primaryColor);

  doc.text("Employee Information", 20, 86.5);

  // Employee Information Table

  autoTable(doc, {

    startY: 93,

    theme: "grid",

    margin: {
      left: 16,
      right: 16,
    },

    body: [

      [
        "Employee Name",
        employee.name,
        "Employee ID",
        employee.id,
      ],

      [
        "Department",
        employee.department,
        "Designation",
        employee.designation,
      ],

      [
        "Salary Month",
        formatMonth(month),
        "Payment Status",
        employee.paymentStatus,
      ],

      [
        "Payment Date",
        formatPaymentDate(employee.paymentDate),
        "Payroll ID",
        employee.paymentId,
      ],

    ],

    styles: {

      font: "helvetica",

      fontSize: 9,

      cellPadding: 3,

      textColor: textColor,

      lineColor: [226, 232, 240],

      lineWidth: 0.2,

      valign: "middle",

      overflow: "linebreak",

    },

    columnStyles: {

      0: {
        cellWidth: 34,
        fontStyle: "bold",
        fillColor: [248, 250, 252],
      },

      1: {
        cellWidth: 52,
      },

      2: {
        cellWidth: 34,
        fontStyle: "bold",
        fillColor: [248, 250, 252],
      },

      3: {
        cellWidth: 58,
      },

    },

  });

  // Salary Breakdown Heading

  let currentY = doc.lastAutoTable.finalY + 8;

  doc.setFillColor(241, 245, 249);

  doc.roundedRect(

    16,

    currentY,

    178,

    10,

    2,

    2,

    "F"

  );

  doc.setFont("helvetica", "bold");

  doc.setFontSize(11);

  doc.setTextColor(...primaryColor);

  doc.text(

    "Salary Breakdown",

    20,

    currentY + 6.5

  );

  // Earnings and Deductions Table

  autoTable(doc, {

    startY: currentY + 13,

    theme: "grid",

    margin: {
      left: 16,
      right: 16,
      bottom: 30,
    },

    head: [

      [
        "Earnings",
        "Amount",
        "Deductions",
        "Amount",
      ],

    ],

    body: [

      [
        "Basic Salary",
        formatAmount(salary.basicSalary),
        "Provident Fund",
        formatAmount(salary.pf),
      ],

      [
        "HRA",
        formatAmount(salary.hra),
        "Other Deductions",
        formatAmount(salary.otherDeductions),
      ],

      [
        "Other Allowances",
        formatAmount(salary.otherAllowances),
        "-",
        "-",
      ],

    ],

    foot: [

      [
        "Gross Salary",
        formatAmount(salary.grossSalary),
        "Total Deductions",
        formatAmount(salary.totalDeductions),
      ],

    ],

    styles: {

      font: "helvetica",

      fontSize: 9,

      cellPadding: 3.5,

      lineColor: [226, 232, 240],

      lineWidth: 0.2,

      textColor: textColor,

      valign: "middle",

    },

    headStyles: {

      fillColor: primaryColor,

      textColor: [255, 255, 255],

      fontStyle: "bold",

      fontSize: 10,

    },

    footStyles: {

      fillColor: [226, 232, 240],

      textColor: primaryColor,

      fontStyle: "bold",

      fontSize: 9,

    },

    columnStyles: {

      0: {
        cellWidth: 48,
      },

      1: {
        cellWidth: 41,
        halign: "right",
      },

      2: {
        cellWidth: 48,
      },

      3: {
        cellWidth: 41,
        halign: "right",
      },

    },

  });

  currentY = doc.lastAutoTable.finalY + 9;

  // Add a new page if more space is required

  if (currentY + 65 > 267) {

    doc.addPage();

    currentY = 25;

    doc.setDrawColor(210, 220, 235);

    doc.rect(10, 10, 190, 277);

  }

  // Net Salary Banner

  doc.setFillColor(220, 252, 231);

  doc.roundedRect(

    16,

    currentY,

    178,

    20,

    3,

    3,

    "F"

  );

  doc.setFont("helvetica", "bold");

  doc.setFontSize(12);

  doc.setTextColor(21, 128, 61);

  doc.text(

    "NET SALARY",

    22,

    currentY + 12

  );

  doc.setFontSize(16);

  doc.text(

    formatAmount(salary.netSalary),

    188,

    currentY + 12,

    { align: "right" }

  );

  currentY += 30;

  // Salary in Words

  doc.setFont("helvetica", "bold");

  doc.setFontSize(10);

  doc.setTextColor(...primaryColor);

  doc.text(

    "Amount in Words",

    17,

    currentY

  );

  doc.setFont("helvetica", "normal");

  doc.setFontSize(10);

  doc.setTextColor(...textColor);

  const amountInWords = numberToWords(

    salary.netSalary

  );

  const wrappedWords = doc.splitTextToSize(

    amountInWords,

    172

  );

  doc.text(

    wrappedWords,

    17,

    currentY + 7

  );

  // Footer and Watermark

  const totalPages = doc.getNumberOfPages();

  for (let page = 1; page <= totalPages; page++) {

    doc.setPage(page);

    // Watermark

    doc.saveGraphicsState();

    doc.setGState(
      new doc.GState({ opacity: 0.11 })
    );

    doc.setFont("helvetica", "bold");

    doc.setFontSize(32);

    doc.setTextColor(80, 100, 140);

    doc.text(

      "SAMPLE - TRAINING",

      51,

      177,

      {
        angle: 32,
      }

    );

    doc.restoreGraphicsState();

    // Footer Line

    doc.setDrawColor(203, 213, 225);

    doc.line(

      16,

      pageHeight - 31,

      194,

      pageHeight - 31

    );

    doc.setFont("helvetica", "bold");

    doc.setFontSize(9);

    doc.setTextColor(...primaryColor);

    doc.text(

      "Demo document generated by TeamDesk",

      pageWidth / 2,

      pageHeight - 25,

      { align: "center" }

    );

    doc.setFont("helvetica", "normal");

    doc.setFontSize(8);

    doc.setTextColor(...grayColor);

    doc.text(

      "For software training only. Not valid as proof of employment, income or payment.",

      pageWidth / 2,

      pageHeight - 20,

      { align: "center" }

    );

    doc.text(

      `Page ${page} of ${totalPages}`,

      pageWidth / 2,

      pageHeight - 14,

      { align: "center" }

    );

  }

  return doc;

}

// Download PDF

export function downloadPayslip(employee, month) {

  const doc = generatePayslip(employee, month);

  const fileName =

    `VividNex_Sample_Payslip_${employee.id}_${month}.pdf`;

  doc.save(fileName);

}

// Generate PDF Preview URL

export function previewPayslip(employee, month) {

  const doc = generatePayslip(employee, month);

  const pdfBlob = doc.output("blob");

  return URL.createObjectURL(pdfBlob);

}

export default generatePayslip;