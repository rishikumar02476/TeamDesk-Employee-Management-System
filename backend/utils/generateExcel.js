const ExcelJS = require("exceljs");

// ========================================
// EXCEL COLORS
// ========================================

const colors = {

  navy: "FF0F172A",

  blue: "FF1D4ED8",

  lightBlue: "FFEFF6FF",

  white: "FFFFFFFF",

  gray: "FF64748B",

  dark: "FF1E293B",

  border: "FFE2E8F0",

  lightGray: "FFF8FAFC",

  green: "FF047857",

  lightGreen: "FFDCFCE7",

  red: "FFDC2626",

  lightRed: "FFFEE2E2",

  orange: "FFD97706",

  lightOrange: "FFFEF3C7",
};

// ========================================
// FILL COLOR HELPER
// ========================================

const createFill = (color) => {

  return {

    type: "pattern",

    pattern: "solid",

    fgColor: {
      argb: color,
    },
  };
};

// ========================================
// BORDER STYLE
// ========================================

const borderStyle = {

  top: {
    style: "thin",
    color: { argb: colors.border },
  },

  bottom: {
    style: "thin",
    color: { argb: colors.border },
  },

  left: {
    style: "thin",
    color: { argb: colors.border },
  },

  right: {
    style: "thin",
    color: { argb: colors.border },
  },
};

// ========================================
// CURRENCY FORMAT
// ========================================

const currencyFormat =
  '"INR" #,##0;[Red]-"INR" #,##0';

// ========================================
// FORMAT SUMMARY LABELS
// ========================================

const formatLabel = (value) => {

  return value

    .replace(/([A-Z])/g, " $1")

    .replace(/^./, (letter) =>
      letter.toUpperCase()
    )

    .trim();
};

// ========================================
// STATUS COLOR HELPER
// ========================================

const applyStatusColor = (cell) => {

  const value = String(
    cell.value || ""
  ).toLowerCase();

  const positiveStatuses = [

    "active",

    "present",

    "approved",

    "paid",

    "checked in",
  ];

  const negativeStatuses = [

    "inactive",

    "absent",

    "rejected",

    "terminated",

    "resigned",
  ];

  const pendingStatuses = [

    "pending",

    "unpaid",

    "half day",

    "short hours",

    "on leave",

    "cancelled",
  ];

  if (positiveStatuses.includes(value)) {

    cell.fill = createFill(
      colors.lightGreen
    );

    cell.font = {

      name: "Calibri",

      size: 11,

      bold: true,

      color: {
        argb: colors.green,
      },
    };
  }

  if (negativeStatuses.includes(value)) {

    cell.fill = createFill(
      colors.lightRed
    );

    cell.font = {

      name: "Calibri",

      size: 11,

      bold: true,

      color: {
        argb: colors.red,
      },
    };
  }

  if (pendingStatuses.includes(value)) {

    cell.fill = createFill(
      colors.lightOrange
    );

    cell.font = {

      name: "Calibri",

      size: 11,

      bold: true,

      color: {
        argb: colors.orange,
      },
    };
  }
};

// ========================================
// GENERATE EXCEL WORKBOOK
// ========================================

const generateExcel = async ({

  reportTitle,

  columns,

  rows,

  summary,

  dateRange,

  filters = {},

}) => {

  const workbook = new ExcelJS.Workbook();

  workbook.creator = "TeamDesk";

  workbook.company =
    "VividNex Innovations Private Limited";

  workbook.created = new Date();

  workbook.modified = new Date();

  // ====================================
  // CREATE MAIN WORKSHEET
  // ====================================

  const worksheet = workbook.addWorksheet(
    "Report",
    {
      views: [
        {
          state: "frozen",

          ySplit: 6,

          showGridLines: false,
        },
      ],

      pageSetup: {

        orientation: "landscape",

        paperSize: 9,

        fitToPage: true,

        fitToWidth: 1,

        fitToHeight: 0,
      },
    }
  );

  const totalColumns = columns.length;

  // ====================================
  // COMPANY TITLE
  // ====================================

  worksheet.mergeCells(
    1,
    1,
    1,
    totalColumns
  );

  const companyCell = worksheet.getCell(
    1,
    1
  );

  companyCell.value =
    "VividNex Innovations Private Limited";

  companyCell.font = {

    name: "Calibri",

    size: 20,

    bold: true,

    color: {
      argb: colors.white,
    },
  };

  companyCell.fill = createFill(
    colors.navy
  );

  companyCell.alignment = {

    horizontal: "center",

    vertical: "middle",
  };

  worksheet.getRow(1).height = 42;

  // ====================================
  // REPORT TITLE
  // ====================================

  worksheet.mergeCells(
    2,
    1,
    2,
    totalColumns
  );

  const reportCell = worksheet.getCell(
    2,
    1
  );

  reportCell.value = reportTitle;

  reportCell.font = {

    name: "Calibri",

    size: 15,

    bold: true,

    color: {
      argb: colors.white,
    },
  };

  reportCell.fill = createFill(
    colors.blue
  );

  reportCell.alignment = {

    horizontal: "center",

    vertical: "middle",
  };

  worksheet.getRow(2).height = 32;

  // ====================================
  // REPORT GENERATED DATE
  // ====================================

  worksheet.mergeCells(
    3,
    1,
    3,
    totalColumns
  );

  const generatedCell = worksheet.getCell(
    3,
    1
  );

  const generatedDate = new Intl.DateTimeFormat(
    "en-IN",
    {
      dateStyle: "medium",

      timeStyle: "short",

      timeZone: "Asia/Kolkata",
    }
  ).format(new Date());

  generatedCell.value =
    `Generated: ${generatedDate} IST   |   Total Records: ${rows.length}`;

  generatedCell.font = {

    name: "Calibri",

    size: 11,

    color: {
      argb: colors.dark,
    },
  };

  generatedCell.fill = createFill(
    colors.lightBlue
  );

  generatedCell.alignment = {

    horizontal: "center",

    vertical: "middle",
  };

  worksheet.getRow(3).height = 25;

  // ====================================
  // TRAINING PROJECT LABEL
  // ====================================

  worksheet.mergeCells(
    4,
    1,
    4,
    totalColumns
  );

  const trainingCell = worksheet.getCell(
    4,
    1
  );

  trainingCell.value =
    "TEAMDESK | TRAINING PROJECT | DEMONSTRATION DATA";

  trainingCell.font = {

    name: "Calibri",

    size: 10,

    bold: true,

    color: {
      argb: colors.gray,
    },
  };

  trainingCell.alignment = {

    horizontal: "center",

    vertical: "middle",
  };

  worksheet.getRow(4).height = 22;

  worksheet.getRow(5).height = 10;

  // ====================================
  // TABLE HEADERS
  // ====================================

  const headerRow = worksheet.getRow(6);

  columns.forEach((column, index) => {

    const cell = headerRow.getCell(
      index + 1
    );

    cell.value = column.header;

    cell.font = {

      name: "Calibri",

      size: 11,

      bold: true,

      color: {
        argb: colors.white,
      },
    };

    cell.fill = createFill(colors.navy);

    cell.alignment = {

      horizontal: "center",

      vertical: "middle",

      wrapText: true,
    };

    cell.border = borderStyle;
  });

  headerRow.height = 32;

  // ====================================
  // ADD TABLE DATA
  // ====================================

  rows.forEach((item, rowIndex) => {

    const row = worksheet.getRow(
      rowIndex + 7
    );

    row.height = 25;

    columns.forEach((column, columnIndex) => {

      const cell = row.getCell(
        columnIndex + 1
      );

      const value = item[column.key];

      // Preserve numeric values

      if (typeof value === "number") {

        cell.value = value;

      } else if (
        value === null ||
        value === undefined ||
        value === ""
      ) {

        cell.value = "-";

      } else {

        // Store user-provided values as text

        cell.value = String(value);
      }

      cell.font = {

        name: "Calibri",

        size: 11,

        color: {
          argb: colors.dark,
        },
      };

      cell.fill = createFill(

        rowIndex % 2 === 0

          ? colors.white

          : colors.lightGray
      );

      cell.border = borderStyle;

      cell.alignment = {

        vertical: "middle",

        horizontal: column.currency

          ? "right"

          : "center",
      };

      // Currency formatting

      if (
        column.currency &&
        typeof value === "number"
      ) {

        cell.numFmt = currencyFormat;
      }

      // Status formatting

      if (column.status) {

        applyStatusColor(cell);
      }
    });
  });

  // ====================================
  // AUTOMATIC COLUMN WIDTH
  // ====================================

  columns.forEach((column, index) => {

    let maxLength = column.header.length;

    for (const row of rows) {

      const value = row[column.key];

      const length = String(
        value ?? ""
      ).length;

      maxLength = Math.max(
        maxLength,
        length
      );
    }

    worksheet.getColumn(index + 1).width =
      Math.min(

        Math.max(

          maxLength + 5,

          column.currency ? 20 : 15
        ),

        50
      );
  });

  // ====================================
  // ENABLE EXCEL FILTERS
  // ====================================

  worksheet.autoFilter = {

    from: {
      row: 6,
      column: 1,
    },

    to: {
      row: 6 + rows.length,
      column: totalColumns,
    },
  };

  // ====================================
  // SUMMARY WORKSHEET
  // ====================================

  const summarySheet = workbook.addWorksheet(
    "Summary",
    {
      views: [
        {
          showGridLines: false,
        },
      ],
    }
  );

  summarySheet.getColumn(1).width = 40;

  summarySheet.getColumn(2).width = 35;

  summarySheet.mergeCells("A1:B1");

  const summaryTitle =
    summarySheet.getCell("A1");

  summaryTitle.value = `${reportTitle} Summary`;

  summaryTitle.fill = createFill(colors.navy);

  summaryTitle.font = {

    name: "Calibri",

    size: 16,

    bold: true,

    color: {
      argb: colors.white,
    },
  };

  summaryTitle.alignment = {

    horizontal: "center",

    vertical: "middle",
  };

  summarySheet.getRow(1).height = 40;

  summarySheet.mergeCells("A2:B2");

  summarySheet.getCell("A2").value =
    "TeamDesk | Training Project";

  summarySheet.getCell("A2").alignment = {

    horizontal: "center",

    vertical: "middle",
  };

  summarySheet.getRow(2).height = 25;

  // Summary headers

  const summaryHeader = summarySheet.getRow(4);

  summaryHeader.values = [

    "Metric",

    "Value",
  ];

  summaryHeader.height = 28;

  summaryHeader.eachCell((cell) => {

    cell.fill = createFill(colors.blue);

    cell.font = {

      bold: true,

      color: {
        argb: colors.white,
      },
    };

    cell.alignment = {

      horizontal: "center",

      vertical: "middle",
    };
  });

  // Add summary information

  const summaryData = {

    ...summary,

    exportedRecords: rows.length,

    generatedAt: generatedDate,

    ...(dateRange && {

      startDate: dateRange.startDate,

      endDate: dateRange.endDate,
    }),
  };

  const currencyFields = [

    "totalGrossSalary",

    "totalDeductions",

    "totalProvidentFund",

    "totalNetSalary",

    "totalPaidAmount",

    "totalPendingAmount",
  ];

  let currentRow = 5;

  for (
    const [key, value] of Object.entries(
      summaryData
    )
  ) {

    const row = summarySheet.getRow(
      currentRow
    );

    row.getCell(1).value = formatLabel(key);

    row.getCell(2).value =
      typeof value === "number"
        ? value
        : String(value ?? "-");

    row.height = 26;

    row.eachCell((cell) => {

      cell.fill = createFill(

        currentRow % 2 === 0

          ? colors.lightBlue

          : colors.white
      );

      cell.font = {

        name: "Calibri",

        size: 11,

        color: {
          argb: colors.dark,
        },
      };

      cell.border = borderStyle;

      cell.alignment = {

        horizontal: "center",

        vertical: "middle",
      };
    });

    if (
      currencyFields.includes(key) &&
      typeof value === "number"
    ) {

      row.getCell(2).numFmt = currencyFormat;
    }

    currentRow++;
  }

  // Add applied filters

  for (
    const [key, value] of Object.entries(
      filters
    )
  ) {

    if (
      typeof value !== "string" ||
      !value.trim()
    ) {
      continue;
    }

    const row = summarySheet.getRow(
      currentRow
    );

    row.getCell(1).value =
      `Filter - ${formatLabel(key)}`;

    row.getCell(2).value = value;

    row.height = 25;

    row.eachCell((cell) => {

      cell.border = borderStyle;

      cell.alignment = {

        horizontal: "center",

        vertical: "middle",
      };
    });

    currentRow++;
  }

  // ====================================
  // GENERATE EXCEL BUFFER
  // ====================================

  const buffer = await workbook.xlsx.writeBuffer();

  return Buffer.from(buffer);
};

module.exports = generateExcel;