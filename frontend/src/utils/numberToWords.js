const ones = [
  "",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
  "Eleven",
  "Twelve",
  "Thirteen",
  "Fourteen",
  "Fifteen",
  "Sixteen",
  "Seventeen",
  "Eighteen",
  "Nineteen",
];

const tens = [
  "",
  "",
  "Twenty",
  "Thirty",
  "Forty",
  "Fifty",
  "Sixty",
  "Seventy",
  "Eighty",
  "Ninety",
];

function convertNumber(number) {

  if (number === 0) {

    return "";

  }

  if (number < 20) {

    return ones[number];

  }

  if (number < 100) {

    return (

      tens[Math.floor(number / 10)] +

      (number % 10
        ? " " + ones[number % 10]
        : "")

    );

  }

  if (number < 1000) {

    return (

      ones[Math.floor(number / 100)] +

      " Hundred" +

      (number % 100
        ? " " + convertNumber(number % 100)
        : "")

    );

  }

  if (number < 100000) {

    return (

      convertNumber(Math.floor(number / 1000)) +

      " Thousand" +

      (number % 1000
        ? " " + convertNumber(number % 1000)
        : "")

    );

  }

  if (number < 10000000) {

    return (

      convertNumber(Math.floor(number / 100000)) +

      " Lakh" +

      (number % 100000
        ? " " + convertNumber(number % 100000)
        : "")

    );

  }

  return (

    convertNumber(Math.floor(number / 10000000)) +

    " Crore" +

    (number % 10000000
      ? " " + convertNumber(number % 10000000)
      : "")

  );

}

function numberToWords(amount) {

  const number = Number(amount);

  if (!Number.isSafeInteger(number) || number < 0) {

    throw new Error("Invalid salary amount.");

  }

  if (number === 0) {

    return "Zero Rupees Only";

  }

  return (

    convertNumber(number) +

    (number === 1
      ? " Rupee Only"
      : " Rupees Only")

  );

}

export default numberToWords;