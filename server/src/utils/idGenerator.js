import crypto from 'node:crypto';

export async function generateSequentialId(Model, field, prefix) {
  const year = new Date().getFullYear();
  const basePrefix = `${prefix}-${year}-`;
  const latest = await Model.findOne({ [field]: new RegExp(`^${basePrefix}`) })
    .sort({ createdAt: -1, [field]: -1 })
    .select(field)
    .lean();

  let nextNum = 1;
  if (latest && latest[field]) {
    const parts = latest[field].split('-');
    const parsed = parseInt(parts[parts.length - 1], 10);
    if (!Number.isNaN(parsed)) {
      nextNum = parsed + 1;
    }
  }

  // Add fallback collision check
  for (let i = 0; i < 5; i += 1) {
    const candidate = `${basePrefix}${String(nextNum + i).padStart(4, '0')}`;
    const exists = await Model.exists({ [field]: candidate });
    if (!exists) return candidate;
  }

  const rand = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `${basePrefix}${Date.now().toString().slice(-4)}${rand}`;
}
