export const addMonths = (date, months) => {
  const copy = new Date(date);
  copy.setMonth(copy.getMonth() + Number(months));
  return copy;
};

export const startOfDay = (date = new Date()) => {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
};
