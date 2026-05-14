export function matchesSearch(record, query, fields = []) {
  const term = query.trim().toLowerCase();
  if (!term) return true;

  return fields.some((field) => {
    const value = record[field];
    return value !== undefined && value !== null && String(value).toLowerCase().includes(term);
  });
}
