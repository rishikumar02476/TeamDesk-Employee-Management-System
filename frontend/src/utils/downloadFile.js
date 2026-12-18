// ==========================================
// PDF AND EXCEL DOWNLOAD UTILITY
// ==========================================

export async function saveExport(
  response,
  name,
  type
) {
  const file = response.data;

  // Validate Download

  if (!(file instanceof Blob) || !file.size) {
    throw new Error(
      "Empty or invalid download."
    );
  }

  // Supported File Formats

  const formats = {
    pdf: "%PDF-",
    xlsx: "PK\x03\x04",
  };

  const prefix = formats[type];

  // Check File Signature

  if (
    !prefix ||
    !(await file.slice(0, 5).text())
      .startsWith(prefix)
  ) {
    throw new Error(
      "Unexpected file format. Please try again."
    );
  }

  // Create Temporary Download URL

  const url = URL.createObjectURL(file);

  const link = document.createElement("a");

  link.href = url;

  // Clean File Name

  link.download =
    name.replace(/[^a-zA-Z0-9_-]/g, "_") +
    "." +
    type;

  document.body.appendChild(link);

  try {
    link.click();

  } finally {
    link.remove();

    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 60000);
  }
}