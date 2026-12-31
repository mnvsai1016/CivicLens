const currentCategories = new Set([
  'stalled_work', 'safety_hazard', 'noise_complaint', 'road_damage', 'water_disruption',
  'traffic_disruption', 'quality_concern', 'environmental', 'other',
])

const legacyCategories = new Map([
  ['delay', 'stalled_work'], ['safety', 'safety_hazard'], ['quality', 'quality_concern'],
  ['traffic', 'traffic_disruption'], ['noise', 'noise_complaint'], ['unauthorized_digging', 'road_damage'],
])

export function resolveReportCategory(value: unknown): string | undefined {
  if (value == null || value === '') return 'other'
  if (typeof value !== 'string') return undefined
  return currentCategories.has(value) ? value : legacyCategories.get(value)
}
