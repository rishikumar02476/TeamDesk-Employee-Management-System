const PDFDocument = require("pdfkit");

const numberToWords = require("./numberToWords");



const formatMoney = (amount) => {

  return (
    "INR " +
    Number(amount || 0).toLocaleString("en-IN")
  );
};

// ========================================
// FORMAT PAYROLL MONTH
// ========================================

const formatMonth = (month) => {

  const [year, monthNumber] =
    month.split("-").map(Number);

  const date = new Date(
    Date.UTC(year, monthNumber - 1, 1)
  );

  return new Intl.DateTimeFormat(
    "en-IN",
    {
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }
  ).format(date);
};

// ========================================
// FORMAT PAYMENT DATE
// ========================================

const formatDate = (date) => {

  if (!date) {
    return "Not Available";
  }

  return new Intl.DateTimeFormat(
    "en-IN",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "Asia/Kolkata",
    }
  ).format(new Date(date));
};

// ========================================
// GENERATE PROFESSIONAL PAYSLIP
// ========================================

const generatePayslip = (payroll) => {

  return new Promise((resolve, reject) => {

    const doc = new PDFDocument({

      size: "A4",

      margin: 0,

      info: {

        Title:
          `Demo Payslip - ${payroll.employeeId}`,

        Author: "TeamDesk Training Project",

        Subject: "Training Salary Statement",
      },
    });

    const chunks = [];

    doc.on("data", (chunk) => {

      chunks.push(chunk);
    });

    doc.on("end", () => {

      resolve(Buffer.concat(chunks));
    });

    doc.on("error", reject);

    // ====================================
    // COLORS
    // ====================================

    const colors = {

      navy: "#0F172A",

      blue: "#1D4ED8",

      lightBlue: "#EFF6FF",

      green: "#047857",

      lightGreen: "#ECFDF5",

      red: "#B91C1C",

      lightRed: "#FEF2F2",

      gray: "#64748B",

      dark: "#1E293B",

      border: "#CBD5E1",

      white: "#FFFFFF",

      background: "#F8FAFC",
    };

    // ====================================
    // TEXT HELPER
    // ====================================

    const drawText = (
      text,
      x,
      y,
      options = {}
    ) => {

      const {

        size = 10,

        color = colors.dark,

        bold = false,

        width = 200,

        align = "left",

        height = 16,

      } = options;

      doc
        .font(
          bold
            ? "Helvetica-Bold"
            : "Helvetica"
        )
        .fontSize(size)
        .fillColor(color)
        .text(
          String(text ?? "-"),
          x,
          y,
          {
            width,
            height,
            align,
            ellipsis: true,
          }
        );
    };

    // ====================================
    // LINE HELPER
    // ====================================

    const drawLine = (x1, y1, x2, y2) => {

      doc
        .moveTo(x1, y1)
        .lineTo(x2, y2)
        .lineWidth(0.7)
        .strokeColor(colors.border)
        .stroke();
    };

    // ====================================
    // PAGE BACKGROUND
    // ====================================

    doc
      .rect(0, 0, 596, 842)
      .fill(colors.white);

    // ====================================
    // COMPANY HEADER
    // ====================================

    doc
      .roundedRect(28, 25, 539, 108, 12)
      .fill(colors.navy);

    doc
      .roundedRect(43, 42, 48, 48, 9)
      .fill(colors.blue);

    drawText("VN", 43, 56, {

      size: 20,

      bold: true,

      color: colors.white,

      width: 48,

      height: 28,

      align: "center",
    });

    drawText(
      payroll.companyName,
      105,
      42,
      {
        size: 17,

        bold: true,

        color: colors.white,

        width: 440,

        height: 24,
      }
    );

    drawText(
      payroll.companyLocation,
      105,
      69,
      {
        size: 11,

        color: "#CBD5E1",

        width: 420,
      }
    );

    drawText(
      "TEAMDESK  |  TRAINING PROJECT",
      105,
      91,
      {
        size: 9,

        color: "#93C5FD",

        width: 400,

        bold: true,
      }
    );

    // ====================================
    // PAYSLIP TITLE
    // ====================================

    drawText(
      "Salary Slip",
      35,
      152,
      {
        size: 21,

        bold: true,

        color: colors.navy,

        width: 230,

        height: 30,
      }
    );

    drawText(
      formatMonth(payroll.month),
      36,
      181,
      {
        size: 11,

        color: colors.gray,

        width: 230,
      }
    );

    // Payment badge

    doc
      .roundedRect(423, 151, 139, 30, 7)
      .fill(colors.lightGreen);

    drawText(
      "PAID - DEMO",
      423,
      161,
      {
        size: 10,

        bold: true,

        color: colors.green,

        width: 139,

        align: "center",
      }
    );

    drawLine(35, 205, 560, 205);

    // ====================================
    // EMPLOYEE INFORMATION
    // ====================================

    drawText(
      "EMPLOYEE INFORMATION",
      35,
      219,
      {
        size: 11,

        bold: true,

        color: colors.blue,

        width: 350,
      }
    );

    doc
      .roundedRect(35, 241, 525, 110, 8)
      .fill(colors.background);

    const employeeInfo = [

      {
        leftLabel: "Employee Name",

        leftValue: payroll.employeeName,

        rightLabel: "Employee ID",

        rightValue: payroll.employeeId,
      },

      {
        leftLabel: "Department",

        leftValue: payroll.department,

        rightLabel: "Designation",

        rightValue: payroll.designation,
      },

      {
        leftLabel: "Calendar Days",

        leftValue: payroll.calendarDays,

        rightLabel: "Payable Days",

        rightValue: payroll.payableDays,
      },
    ];

    employeeInfo.forEach((item, index) => {

      const y = 249 + index * 34;

      drawText(item.leftLabel, 47, y, {

        size: 8,

        color: colors.gray,

        width: 230,
      });

      drawText(item.leftValue, 47, y + 12, {

        size: 10,

        bold: true,

        width: 239,
      });

      drawText(item.rightLabel, 310, y, {

        size: 8,

        color: colors.gray,

        width: 225,
      });

      drawText(item.rightValue, 310, y + 12, {

        size: 10,

        bold: true,

        width: 235,
      });
    });

    // ====================================
    // SALARY BREAKDOWN
    // ====================================

    drawText(
      "SALARY BREAKDOWN",
      35,
      368,
      {
        size: 11,

        bold: true,

        color: colors.blue,

        width: 300,
      }
    );

    // Earnings header

    doc
      .roundedRect(35, 390, 255, 30, 5)
      .fill(colors.lightGreen);

    drawText("EARNINGS", 46, 400, {

      size: 10,

      bold: true,

      color: colors.green,

      width: 140,
    });

    drawText("AMOUNT", 180, 400, {

      size: 9,

      bold: true,

      color: colors.green,

      width: 99,

      align: "right",
    });

    // Deductions header

    doc
      .roundedRect(305, 390, 255, 30, 5)
      .fill(colors.lightRed);

    drawText("DEDUCTIONS", 316, 400, {

      size: 10,

      bold: true,

      color: colors.red,

      width: 135,
    });

    drawText("AMOUNT", 447, 400, {

      size: 9,

      bold: true,

      color: colors.red,

      width: 102,

      align: "right",
    });

    // Earnings rows

    const earnings = [

      [
        "Basic Salary",
        payroll.basicSalary,
      ],

      [
        "House Rent Allowance",
        payroll.hra,
      ],

      [
        "Other Allowances",
        payroll.otherAllowances,
      ],
    ];

    earnings.forEach(([label, amount], index) => {

      const y = 432 + index * 27;

      drawText(label, 45, y, {

        size: 9,

        width: 139,
      });

      drawText(
        formatMoney(amount),
        176,
        y,
        {
          size: 9,

          bold: true,

          width: 104,

          align: "right",
        }
      );
    });

    // Deduction rows

    const deductions = [

      [
        "Provident Fund",
        payroll.providentFund,
      ],

      [
        "Other Deductions",
        payroll.otherDeductions,
      ],
    ];

    deductions.forEach(
      ([label, amount], index) => {

        const y = 432 + index * 27;

        drawText(label, 315, y, {

          size: 9,

          width: 130,
        });

        drawText(
          formatMoney(amount),
          440,
          y,
          {
            size: 9,

            bold: true,

            width: 109,

            align: "right",
          }
        );
      }
    );

    drawLine(35, 509, 290, 509);

    drawLine(305, 509, 560, 509);

    // Gross salary

    drawText("Gross Salary", 45, 521, {

      size: 10,

      bold: true,

      width: 125,
    });

    drawText(
      formatMoney(payroll.grossSalary),
      168,
      521,
      {
        size: 10,

        bold: true,

        color: colors.green,

        width: 112,

        align: "right",
      }
    );

    // Total deductions

    drawText(
      "Total Deductions",
      315,
      521,
      {
        size: 10,

        bold: true,

        width: 125,
      }
    );

    drawText(
      formatMoney(payroll.totalDeductions),
      438,
      521,
      {
        size: 10,

        bold: true,

        color: colors.red,

        width: 111,

        align: "right",
      }
    );

    // ====================================
    // SALARY ADJUSTMENTS
    // ====================================

    drawText(
      `Monthly Salary: ${formatMoney(payroll.monthlySalary)}`,
      35,
      548,
      {
        size: 9,

        color: colors.gray,

        width: 250,
      }
    );

    drawText(
      `Unpaid Leave Days: ${payroll.unpaidLeaveDays}`,
      310,
      548,
      {
        size: 9,

        color: colors.gray,

        width: 245,
      }
    );

    drawText(
      `Joining Adjustment: ${formatMoney(payroll.joiningDeduction)}`,
      35,
      565,
      {
        size: 9,

        color: colors.gray,

        width: 260,
      }
    );

    drawText(
      `Unpaid Leave Adjustment: ${formatMoney(payroll.unpaidLeaveDeduction)}`,
      310,
      565,
      {
        size: 9,

        color: colors.gray,

        width: 250,
      }
    );

    // ====================================
    // NET SALARY BOX
    // ====================================

    doc
      .roundedRect(35, 589, 525, 78, 10)
      .fill(colors.blue);

    drawText(
      "NET SALARY",
      50,
      601,
      {
        size: 10,

        bold: true,

        color: "#DBEAFE",

        width: 200,
      }
    );

    drawText(
      formatMoney(payroll.netSalary),
      50,
      622,
      {
        size: 24,

        bold: true,

        color: colors.white,

        width: 480,

        height: 32,
      }
    );

    // ====================================
    // AMOUNT IN WORDS
    // ====================================

    drawText(
      "AMOUNT IN WORDS",
      35,
      681,
      {
        size: 9,

        bold: true,

        color: colors.gray,

        width: 250,
      }
    );

    drawText(
      numberToWords(payroll.netSalary),
      35,
      696,
      {
        size: 10,

        bold: true,

        width: 525,

        height: 30,
      }
    );

    // ====================================
    // PAYMENT DETAILS
    // ====================================

    drawLine(35, 727, 560, 727);

    drawText(
      `Payment Date: ${formatDate(payroll.paymentDate)}`,
      35,
      739,
      {
        size: 9,

        width: 250,
      }
    );

    drawText(
      `Method: ${payroll.paymentMethod}`,
      310,
      739,
      {
        size: 9,

        width: 250,
      }
    );

    drawText(
      `Demo Reference: ${payroll.transactionId}`,
      35,
      757,
      {
        size: 9,

        width: 525,
      }
    );

    // ====================================
    // TRAINING WATERMARK
    // ====================================

    doc.save();

    doc
      .rotate(-32, {
        origin: [298, 420],
      })
      .fillOpacity(0.09)
      .font("Helvetica-Bold")
      .fontSize(43)
      .fillColor("#475569")
      .text(
        "TRAINING DEMO",
        48,
        393,
        {
          width: 500,

          align: "center",

          lineBreak: false,
        }
      );

    doc.restore();

    // ====================================
    // FOOTER
    // ====================================

    doc
      .roundedRect(35, 783, 525, 35, 6)
      .fill(colors.lightBlue);

    drawText(
      "TEAMDESK | TRAINING PROJECT | DEMO PAYSLIP",
      35,
      790,
      {
        size: 9,

        bold: true,

        color: colors.blue,

        width: 525,

        align: "center",
      }
    );

    drawText(
      "For demonstration only. No actual salary payment has been made.",
      35,
      803,
      {
        size: 8,

        color: colors.gray,

        width: 525,

        align: "center",
      }
    );

    // Finalize PDF

    doc.end();
  });
};

module.exports = generatePayslip;