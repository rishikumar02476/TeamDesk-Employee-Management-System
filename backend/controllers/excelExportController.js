const generateExcel = require(
  "../utils/generateExcel"
);

const {

  getEmployeeReport,

  getAttendanceReport,

  getLeaveReport,

  getPayrollReport,

  getDepartmentReport,

} = require("./reportController");

const {
  getIndianDate,
} = require("../utils/attendanceUtils");

// ========================================
// EXPORT CONFIGURATION
// ========================================

const PAGE_SIZE = 100;

const MAX_EXPORT_RECORDS = 10000;

// ========================================
// DATE FORMAT HELPER
// ========================================

const formatDate = (date) => {

  if (!date) {
    return "-";
  }

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "-";
  }

  return new Intl.DateTimeFormat(
    "en-IN",
    {
      day: "2-digit",

      month: "short",

      year: "numeric",

      timeZone: "Asia/Kolkata",
    }
  ).format(parsedDate);
};

// ========================================
// EMPLOYEE REPORT COLUMNS
// ========================================

const employeeColumns = [

  { header: "S.No", key: "serialNo" },

  { header: "Employee ID", key: "employeeId" },

  { header: "Employee Name", key: "name" },

  { header: "Email", key: "email" },

  { header: "Phone", key: "phone" },

  { header: "Department", key: "department" },

  { header: "Designation", key: "designation" },

  { header: "Joining Date", key: "joiningDate" },

  { header: "Work Mode", key: "workMode" },

  {
    header: "Employment Type",
    key: "employmentType",
  },

  {
    header: "Status",
    key: "status",
    status: true,
  },
];

// ========================================
// ATTENDANCE REPORT COLUMNS
// ========================================

const attendanceColumns = [

  { header: "S.No", key: "serialNo" },

  { header: "Employee ID", key: "employeeId" },

  { header: "Employee Name", key: "name" },

  { header: "Department", key: "department" },

  { header: "Date", key: "date" },

  { header: "Check In", key: "checkIn" },

  { header: "Check Out", key: "checkOut" },

  {
    header: "Working Hours",
    key: "workingHours",
  },

  {
    header: "Working Minutes",
    key: "workingMinutes",
  },

  {
    header: "Overtime Hours",
    key: "overtimeHours",
  },

  { header: "Late", key: "isLate" },

  {
    header: "Late Minutes",
    key: "lateMinutes",
  },

  {
    header: "Status",
    key: "status",
    status: true,
  },
];

// ========================================
// LEAVE REPORT COLUMNS
// ========================================

const leaveColumns = [

  { header: "S.No", key: "serialNo" },

  { header: "Employee ID", key: "employeeId" },

  { header: "Employee Name", key: "name" },

  { header: "Department", key: "department" },

  { header: "Leave Type", key: "leaveType" },

  { header: "Start Date", key: "startDate" },

  { header: "End Date", key: "endDate" },

  { header: "Total Days", key: "totalDays" },

  {
    header: "Days In Report Range",
    key: "daysInRange",
  },

  {
    header: "Applied Date",
    key: "createdAt",
  },

  {
    header: "Status",
    key: "status",
    status: true,
  },
];

// ========================================
// PAYROLL REPORT COLUMNS
// ========================================

const payrollColumns = [

  { header: "S.No", key: "serialNo" },

  { header: "Employee ID", key: "employeeId" },

  {
    header: "Employee Name",
    key: "employeeName",
  },

  { header: "Department", key: "department" },

  { header: "Designation", key: "designation" },

  { header: "Month", key: "month" },

  {
    header: "Monthly Salary",
    key: "monthlySalary",
    currency: true,
  },

  {
    header: "Gross Salary",
    key: "grossSalary",
    currency: true,
  },

  {
    header: "Provident Fund",
    key: "providentFund",
    currency: true,
  },

  {
    header: "Total Deductions",
    key: "totalDeductions",
    currency: true,
  },

  {
    header: "Net Salary",
    key: "netSalary",
    currency: true,
  },

  {
    header: "Unpaid Leave Days",
    key: "unpaidLeaveDays",
  },

  {
    header: "Payment Status",
    key: "paymentStatus",
    status: true,
  },

  {
    header: "Payment Method",
    key: "paymentMethod",
  },

  {
    header: "Payment Date",
    key: "paymentDate",
  },
];

// ========================================
// DEPARTMENT REPORT COLUMNS
// ========================================

const departmentColumns = [

  { header: "S.No", key: "serialNo" },

  {
    header: "Department ID",
    key: "departmentId",
  },

  { header: "Department Name", key: "name" },

  { header: "Department Code", key: "code" },

  { header: "Location", key: "location" },

  {
    header: "Total Employees",
    key: "totalEmployees",
  },

  {
    header: "Active Employees",
    key: "activeEmployees",
  },

  {
    header: "Remote Employees",
    key: "remoteEmployees",
  },

  {
    header: "Created Date",
    key: "createdAt",
  },

  {
    header: "Status",
    key: "status",
    status: true,
  },
];

// ========================================
// READ ONE REPORT PAGE
// REUSE STEP 44 REPORT CONTROLLERS
// ========================================

const readReportPage = async (
  controller,
  query,
  user,
  page
) => {

  let result;

  let statusCode = 200;

  let controllerError;

  const reportRequest = {

    user,

    query: {

      ...query,

      page: String(page),

      limit: String(PAGE_SIZE),
    },
  };

  const reportResponse = {

    status(code) {

      statusCode = code;

      return this;
    },

    json(data) {

      result = data;

      return data;
    },
  };

  await controller(

    reportRequest,

    reportResponse,

    (error) => {

      controllerError = error;
    }
  );

  if (controllerError) {
    throw controllerError;
  }

  if (!result) {

    throw new Error(
      "Report controller returned no data"
    );
  }

  if (statusCode >= 400 || !result.success) {

    const error = new Error(
      result.message || "Report generation failed"
    );

    error.exportStatus = statusCode;

    throw error;
  }

  return result;
};

// ========================================
// FETCH ALL FILTERED REPORT PAGES
// ========================================

const fetchCompleteReport = async (
  controller,
  dataKey,
  query,
  user
) => {

  const firstPage = await readReportPage(

    controller,

    query,

    user,

    1
  );

  const {
    totalRecords,
    totalPages,
  } = firstPage.pagination;

  // Protect server memory

  if (totalRecords > MAX_EXPORT_RECORDS) {

    const error = new Error(
      "Too many records. Please apply a smaller date range or filter."
    );

    error.exportStatus = 413;

    throw error;
  }

  const records = [
    ...firstPage[dataKey],
  ];

  // Fetch remaining pages

  for (
    let page = 2;
    page <= totalPages;
    page++
  ) {

    const result = await readReportPage(

      controller,

      query,

      user,

      page
    );

    if (
      result.pagination.totalRecords !==
      totalRecords
    ) {

      const error = new Error(
        "Report data changed. Please export again."
      );

      error.exportStatus = 409;

      throw error;
    }

    records.push(
      ...result[dataKey]
    );
  }

  if (records.length !== totalRecords) {

    const error = new Error(
      "Report data changed. Please try again."
    );

    error.exportStatus = 409;

    throw error;
  }

  return {

    records,

    summary: firstPage.summary,

    dateRange: firstPage.dateRange || null,
  };
};

// ========================================
// SEND EXCEL FILE
// ========================================

const sendExcelFile = async ({

  req,

  res,

  controller,

  dataKey,

  reportTitle,

  filePrefix,

  columns,

  transform,

  allowedFilters,

}) => {

  const query = {};

  // Copy only supported filters

  for (const key of allowedFilters) {

    if (req.query[key] !== undefined) {

      query[key] = req.query[key];
    }
  }

  // Fetch complete filtered report

  const report = await fetchCompleteReport(

    controller,

    dataKey,

    query,

    req.user
  );

  // Prepare Excel rows

  const rows = report.records.map(
    (record, index) => ({

      serialNo: index + 1,

      ...transform(record),
    })
  );

  // Generate Excel file

  const buffer = await generateExcel({

    reportTitle,

    columns,

    rows,

    summary: report.summary,

    dateRange: report.dateRange,

    filters: query,
  });

  const today = getIndianDate();

  const fileName =
    `VividNex_Demo_${filePrefix}_${today}.xlsx`;

  res.setHeader(

    "Content-Type",

    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  );

  res.setHeader(

    "Content-Disposition",

    `attachment; filename="${fileName}"`
  );

  res.setHeader(

    "Content-Length",

    buffer.length
  );

  res.setHeader(

    "Cache-Control",

    "private, no-store"
  );

  res.setHeader(

    "X-Content-Type-Options",

    "nosniff"
  );

  return res.status(200).send(buffer);
};

// ========================================
// EXPORT ERROR HANDLER
// ========================================

const handleExportError = (
  error,
  res,
  next
) => {

  if (error.exportStatus) {

    return res.status(
      error.exportStatus
    ).json({

      success: false,

      message: error.message,
    });
  }

  next(error);
};

// ========================================
// EXPORT EMPLOYEE REPORT
// ========================================

const exportEmployeesExcel = async (
  req,
  res,
  next
) => {

  try {

    return await sendExcelFile({

      req,

      res,

      controller: getEmployeeReport,

      dataKey: "employees",

      reportTitle: "Employee Report",

      filePrefix: "Employee_Report",

      columns: employeeColumns,

      allowedFilters: [

        "search",

        "department",

        "status",

        "workMode",

        "month",

        "startDate",

        "endDate",
      ],

      transform: (employee) => ({

        employeeId: employee.employeeId,

        name: employee.name,

        email: employee.email,

        phone: employee.phone,

        department: employee.department,

        designation: employee.designation,

        joiningDate: formatDate(
          employee.joiningDate
        ),

        workMode: employee.workMode,

        employmentType:
          employee.employmentType,

        status: employee.status,
      }),
    });

  } catch (error) {

    return handleExportError(
      error,
      res,
      next
    );
  }
};

// ========================================
// EXPORT ATTENDANCE REPORT
// ========================================

const exportAttendanceExcel = async (
  req,
  res,
  next
) => {

  try {

    return await sendExcelFile({

      req,

      res,

      controller: getAttendanceReport,

      dataKey: "attendance",

      reportTitle: "Attendance Report",

      filePrefix: "Attendance_Report",

      columns: attendanceColumns,

      allowedFilters: [

        "search",

        "employeeId",

        "department",

        "status",

        "month",

        "startDate",

        "endDate",
      ],

      transform: (record) => ({

        employeeId: record.employeeId,

        name: record.employee?.name,

        department:
          record.employee?.department,

        date: record.date,

        checkIn: record.checkIn,

        checkOut: record.checkOut,

        workingHours: record.workingHours,

        workingMinutes:
          record.workingMinutes,

        overtimeHours:
          record.overtimeHours,

        isLate: record.isLate
          ? "Yes"
          : "No",

        lateMinutes: record.lateMinutes,

        status: record.status,
      }),
    });

  } catch (error) {

    return handleExportError(
      error,
      res,
      next
    );
  }
};

// ========================================
// EXPORT LEAVE REPORT
// ========================================

const exportLeavesExcel = async (
  req,
  res,
  next
) => {

  try {

    return await sendExcelFile({

      req,

      res,

      controller: getLeaveReport,

      dataKey: "leaves",

      reportTitle: "Leave Report",

      filePrefix: "Leave_Report",

      columns: leaveColumns,

      allowedFilters: [

        "search",

        "employeeId",

        "department",

        "leaveType",

        "status",

        "month",

        "startDate",

        "endDate",
      ],

      transform: (leave) => ({

        employeeId: leave.employeeId,

        name: leave.employee?.name,

        department:
          leave.employee?.department,

        leaveType: leave.leaveType,

        startDate: leave.startDate,

        endDate: leave.endDate,

        totalDays: leave.totalDays,

        daysInRange: leave.daysInRange,

        createdAt: formatDate(
          leave.createdAt
        ),

        status: leave.status,
      }),
    });

  } catch (error) {

    return handleExportError(
      error,
      res,
      next
    );
  }
};

// ========================================
// EXPORT PAYROLL REPORT
// ADMIN ONLY
// ========================================

const exportPayrollExcel = async (
  req,
  res,
  next
) => {

  try {

    return await sendExcelFile({

      req,

      res,

      controller: getPayrollReport,

      dataKey: "payrolls",

      reportTitle: "Payroll Report - Training Demo",

      filePrefix: "Payroll_Report",

      columns: payrollColumns,

      allowedFilters: [

        "search",

        "department",

        "paymentStatus",

        "month",

        "startDate",

        "endDate",
      ],

      transform: (payroll) => ({

        employeeId: payroll.employeeId,

        employeeName:
          payroll.employeeName,

        department: payroll.department,

        designation: payroll.designation,

        month: payroll.month,

        monthlySalary:
          payroll.monthlySalary,

        grossSalary: payroll.grossSalary,

        providentFund:
          payroll.providentFund,

        totalDeductions:
          payroll.totalDeductions,

        netSalary: payroll.netSalary,

        unpaidLeaveDays:
          payroll.unpaidLeaveDays,

        paymentStatus:
          payroll.paymentStatus,

        paymentMethod:
          payroll.paymentMethod,

        paymentDate: formatDate(
          payroll.paymentDate
        ),
      }),
    });

  } catch (error) {

    return handleExportError(
      error,
      res,
      next
    );
  }
};

// ========================================
// EXPORT DEPARTMENT REPORT
// ========================================

const exportDepartmentsExcel = async (
  req,
  res,
  next
) => {

  try {

    return await sendExcelFile({

      req,

      res,

      controller: getDepartmentReport,

      dataKey: "departments",

      reportTitle: "Department Report",

      filePrefix: "Department_Report",

      columns: departmentColumns,

      allowedFilters: [

        "search",

        "status",
      ],

      transform: (department) => ({

        departmentId:
          department.departmentId,

        name: department.name,

        code: department.code,

        location: department.location,

        totalEmployees:
          department.totalEmployees,

        activeEmployees:
          department.activeEmployees,

        remoteEmployees:
          department.remoteEmployees,

        createdAt: formatDate(
          department.createdAt
        ),

        status: department.status,
      }),
    });

  } catch (error) {

    return handleExportError(
      error,
      res,
      next
    );
  }
};

// ========================================
// EXPORT CONTROLLERS
// ========================================

module.exports = {

  exportEmployeesExcel,

  exportAttendanceExcel,

  exportLeavesExcel,

  exportPayrollExcel,

  exportDepartmentsExcel,
};