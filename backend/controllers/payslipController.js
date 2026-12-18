const Payroll = require("../models/Payroll");

const Employee = require("../models/Employee");

const generatePayslip = require(
  "../utils/generatePayslip"
);

// ========================================
// DOWNLOAD SALARY SLIP
// GET /api/payroll/:id/payslip
// ========================================

const downloadPayslip = async (
  req,
  res,
  next
) => {

  try {

    const { id } = req.params;

    // Validate payroll ID

    if (!/^[a-fA-F0-9]{24}$/.test(id)) {

      return res.status(400).json({

        success: false,

        message: "Invalid payroll ID",
      });
    }

    // Base filter

    const filter = {

      _id: id,

      isTrainingRecord: true,
    };

    // Employee can access only own payslip

    if (req.user.role === "employee") {

      const employee = await Employee.findOne({

        user: req.user._id,

        isDeleted: false,

      }).select("_id");

      if (!employee) {

        return res.status(404).json({

          success: false,

          message:
            "Employee account is not linked",
        });
      }

      filter.employee = employee._id;
    }

    // Fetch payroll

    const payroll = await Payroll.findOne(
      filter
    ).lean();

    if (!payroll) {

      return res.status(404).json({

        success: false,

        message:
          "Salary slip not found",
      });
    }

    // Check payment status

    if (payroll.paymentStatus !== "Paid") {

      return res.status(409).json({

        success: false,

        message:
          "Salary slip is available after salary is marked as paid",
      });
    }

    // Validate payment information

    if (
      !payroll.paymentDate ||
      !payroll.paymentMethod ||
      !payroll.transactionId
    ) {

      return res.status(409).json({

        success: false,

        message:
          "Payment information is incomplete",
      });
    }

    // Validate salary amount

    if (
      !Number.isSafeInteger(payroll.netSalary) ||
      payroll.netSalary < 0
    ) {

      return res.status(400).json({

        success: false,

        message: "Invalid salary information",
      });
    }

    // Generate PDF

    const pdfBuffer = await generatePayslip(
      payroll
    );

    // Generate filename

    const fileName =
      `VividNex_Demo_Payslip_${payroll.employeeId}_${payroll.month}.pdf`;

    // Response headers

    res.setHeader(
      "Content-Type",
      "application/pdf"
    );

    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${fileName}"`
    );

    res.setHeader(
      "Content-Length",
      pdfBuffer.length
    );

    res.setHeader(
      "Cache-Control",
      "private, no-store"
    );

    res.setHeader(
      "X-Content-Type-Options",
      "nosniff"
    );

    // Send PDF

    return res.status(200).send(pdfBuffer);

  } catch (error) {

    next(error);
  }
};

// ========================================
// EXPORT CONTROLLER
// ========================================

module.exports = {

  downloadPayslip,
};