export function getLocalDate(date = new Date()) {

  const year = date.getFullYear();

  const month = String(
    date.getMonth() + 1
  ).padStart(2, "0");

  const day = String(
    date.getDate()
  ).padStart(2, "0");

  return `${year}-${month}-${day}`;

}

// Yesterday Date

const yesterdayDate = new Date();

yesterdayDate.setDate(yesterdayDate.getDate() - 1);

const yesterday = getLocalDate(yesterdayDate);

// Previous Attendance Records

const attendanceData = [

  {
    id: "ATT001",
    employeeId: "EMP001",
    date: yesterday,
    checkIn: "09:05:00",
    checkOut: "18:10:00",
    status: "Present",
  },

  {
    id: "ATT002",
    employeeId: "EMP002",
    date: yesterday,
    checkIn: "09:50:00",
    checkOut: "18:30:00",
    status: "Late",
  },

  {
    id: "ATT003",
    employeeId: "EMP003",
    date: yesterday,
    checkIn: "09:00:00",
    checkOut: "18:00:00",
    status: "Present",
  },

  {
    id: "ATT004",
    employeeId: "EMP004",
    date: yesterday,
    checkIn: "09:10:00",
    checkOut: "18:15:00",
    status: "Present",
  },

  {
    id: "ATT005",
    employeeId: "EMP006",
    date: yesterday,
    checkIn: "",
    checkOut: "",
    status: "Absent",
  },

  {
    id: "ATT006",
    employeeId: "EMP007",
    date: yesterday,
    checkIn: "",
    checkOut: "",
    status: "On Leave",
  },

  {
    id: "ATT007",
    employeeId: "EMP008",
    date: yesterday,
    checkIn: "09:15:00",
    checkOut: "18:00:00",
    status: "Present",
  },

];

export default attendanceData;