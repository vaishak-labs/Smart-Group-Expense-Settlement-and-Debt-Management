export const formatCurrency = (value) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(Number(value || 0));

export const formatDate = (value) => {
  if (!value) {
    return 'Recently added';
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return 'Recently added';
  }

  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
};

export const getPersonLabel = (person, fallback = 'Unknown') => {
  if (!person) {
    return fallback;
  }

  if (typeof person === 'string') {
    return person;
  }

  return person.name || person.email || person._id || fallback;
};
