import ExcelJS from "exceljs";

import { getLocalDate } from "../data/attendanceData";

async function exportExcel({
  reportName,
  columns,
  data,
  filterSummary,
}) {

  // Create Workbook

  const workbook = new ExcelJS.Workbook();

  workbook.creator = "TeamDesk Training Project";

  workbook.created = new Date();

  // Create Worksheet

  const worksheet = workbook.addWorksheet("Report");

  const totalColumns = columns.length;

  // Column Width

  columns.forEach((column, index) => {

    worksheet.getColumn(index + 1).width =
      column.width || 22;

  });

  // Company Name

  worksheet.mergeCells(1, 1, 1, totalColumns);

  const companyCell = worksheet.getCell("A1");

  companyCell.value =
    "VividNex Innovations Private Limited";

  companyCell.font = {

    name: "Arial",

    size: 20,

    bold: true,

    color: { argb: "FFFFFFFF" },

  };

  companyCell.fill = {

    type: "pattern",

    pattern: "solid",

    fgColor: { argb: "FF0F234B" },

  };

  companyCell.alignment = {

    horizontal: "center",

    vertical: "middle",

  };

  worksheet.getRow(1).height = 42;

  // Report Title

  worksheet.mergeCells(2, 1, 2, totalColumns);

  const titleCell = worksheet.getCell("A2");

  titleCell.value = reportName;

  titleCell.font = {

    size: 15,

    bold: true,

    color: { argb: "FF1D4ED8" },

  };

  titleCell.fill = {

    type: "pattern",

    pattern: "solid",

    fgColor: { argb: "FFEFF6FF" },

  };

  titleCell.alignment = {

    horizontal: "center",

    vertical: "middle",

  };

  worksheet.getRow(2).height = 32;

  // Generated Date

  worksheet.mergeCells(3, 1, 3, totalColumns);

  const dateCell = worksheet.getCell("A3");

  dateCell.value =
    `Generated on ${new Date().toLocaleString("en-IN")}`;

  dateCell.font = {

    size: 11,

    color: { argb: "FF64748B" },

  };

  dateCell.alignment = {

    horizontal: "center",

    vertical: "middle",

  };

  worksheet.getRow(3).height = 24;

  // Report Filters

  worksheet.mergeCells(4, 1, 4, totalColumns);

  const filtersCell = worksheet.getCell("A4");

  filtersCell.value = filterSummary;

  filtersCell.alignment = {

    horizontal: "center",

    vertical: "middle",

    wrapText: true,

  };

  worksheet.getRow(4).height = 32;

  // Training Label

  worksheet.mergeCells(5, 1, 5, totalColumns);

  const trainingCell = worksheet.getCell("A5");

  trainingCell.value =
    "SAMPLE REPORT - TEAMDESK TRAINING PROJECT";

  trainingCell.font = {

    bold: true,

    size: 11,

    color: { argb: "FFB45309" },

  };

  trainingCell.alignment = {

    horizontal: "center",

    vertical: "middle",

  };

  worksheet.getRow(5).height = 25;

  // Table Header

  const headerRow = worksheet.getRow(7);

  columns.forEach((column, index) => {

    headerRow.getCell(index + 1).value = column.label;

  });

  headerRow.height = 30;

  headerRow.eachCell((cell) => {

    cell.font = {

      bold: true,

      size: 11,

      color: { argb: "FFFFFFFF" },

    };

    cell.fill = {

      type: "pattern",

      pattern: "solid",

      fgColor: { argb: "FF2563EB" },

    };

    cell.alignment = {

      horizontal: "center",

      vertical: "middle",

    };

    cell.border = {

      top: { style: "thin" },

      bottom: { style: "thin" },

      left: { style: "thin" },

      right: { style: "thin" },

    };

  });

  // Add Report Data

  data.forEach((item, index) => {

    const row = worksheet.getRow(index + 8);

    columns.forEach((column, columnIndex) => {

      const cell = row.getCell(columnIndex + 1);

      cell.value = item[column.key] ?? "";

      cell.font = {

        name: "Arial",

        size: 11,

        color: { argb: "FF1E293B" },

      };

      cell.fill = {

        type: "pattern",

        pattern: "solid",

        fgColor: {

          argb: index % 2 === 0
            ? "FFFFFFFF"
            : "FFF1F5F9",

        },

      };

      cell.alignment = {

        vertical: "middle",

        horizontal: column.currency ? "right" : "left",

        wrapText: true,

      };

      cell.border = {

        bottom: {

          style: "thin",

          color: { argb: "FFE2E8F0" },

        },

      };

      // Salary Format

      if (column.currency) {

        cell.numFmt = '"INR" #,##0';

      }

      // Status Colors

      if (

        ["Active", "Present", "Approved", "Paid"].includes(
          cell.value
        )

      ) {

        cell.font = {

          bold: true,

          color: { argb: "FF15803D" },

        };

      }

      if (

        ["Inactive", "Absent", "Rejected"].includes(
          cell.value
        )

      ) {

        cell.font = {

          bold: true,

          color: { argb: "FFDC2626" },

        };

      }

      if (

        ["Pending", "Late", "On Leave", "Unpaid"].includes(
          cell.value
        )

      ) {

        cell.font = {

          bold: true,

          color: { argb: "FFD97706" },

        };

      }

    });

    row.height = 32;

  });

  // Total Records

  const footerRow = data.length + 9;

  worksheet.mergeCells(

    footerRow,

    1,

    footerRow,

    totalColumns

  );

  const footer = worksheet.getCell(footerRow, 1);

  footer.value = `Total Records: ${data.length}`;

  footer.font = {

    bold: true,

    size: 12,

    color: { argb: "FF0F234B" },

  };

  footer.alignment = {

    horizontal: "center",

    vertical: "middle",

  };

  worksheet.getRow(footerRow).height = 30;

  // Excel Filters

  worksheet.autoFilter = {

    from: {
      row: 7,
      column: 1,
    },

    to: {
      row: 7 + data.length,
      column: totalColumns,
    },

  };

  // Freeze Header

  worksheet.views = [

    {
      state: "frozen",
      ySplit: 7,
    },

  ];

  // Generate Excel File

  const buffer = await workbook.xlsx.writeBuffer();

  const blob = new Blob([buffer], {

    type:
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",

  });

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = url;

  link.download =
    `VividNex_Sample_${reportName.replaceAll(" ", "_")}_${getLocalDate()}.xlsx`;

  document.body.appendChild(link);

  link.click();

  link.remove();

  setTimeout(() => {

    URL.revokeObjectURL(url);

  }, 10000);

}

export default exportExcel;