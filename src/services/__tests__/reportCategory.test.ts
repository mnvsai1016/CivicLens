import { describe, expect, it } from 'vitest'
import { REPORT_CATEGORY_LABELS } from '../../types'
import { resolveReportCategory } from '../../../supabase/functions/_shared/reportCategory'

describe('report category validation', () => {
  it('preserves every current category from the form and registry', () => {
    for (const category of Object.keys(REPORT_CATEGORY_LABELS)) expect(resolveReportCategory(category)).toBe(category)
  })

  it('accepts historic client values and does not silently recategorize invalid values', () => {
    expect(resolveReportCategory('delay')).toBe('stalled_work')
    expect(resolveReportCategory('quality')).toBe('quality_concern')
    expect(resolveReportCategory(undefined)).toBe('other')
    expect(resolveReportCategory('constructor')).toBeUndefined()
    expect(resolveReportCategory('invalid_category')).toBeUndefined()
  })
})
