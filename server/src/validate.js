export const isText = (value, max = Infinity, min = 0) =>
  typeof value === "string" && value.trim() !== "" && value.length >= min && value.length <= max;

export const isEmail = (value) => isText(value, 254) && /^[^@\r\n]+@[^@\r\n]+$/.test(value);

export const isInt = (value, min, max = 2147483647) => Number.isInteger(value) && value >= min && value <= max;

export const invalid = (res) => res.status(400).json({ title: "One or more validation errors occurred." });
