export const formatMonthYear = (isoDate) =>
  new Date(isoDate).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

formatMonthYear("2027-01-01T13:46:31.785Z"); // "January 2027"