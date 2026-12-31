import { describe, expect, it } from 'vitest'
import type { Project } from '../../types'
import { projectDeliveryMetrics } from '../projectDeliveryMetrics'

const project = (
  status: Project['status'], actualEndDate?: string, confidenceIndicator: Project['confidenceIndicator'] = 'on_track',
) => ({ status, actualEndDate, originalEndDate: '2026-06-15', confidenceIndicator })

describe('project delivery metrics', () => {
  it('counts open work independently from recorded completions', () => {
    expect(projectDeliveryMetrics([
      project('in_progress'), project('planned', undefined, 'delayed'), project('delayed'),
      project('in_progress', undefined, 'at_risk'), project('cancelled'),
    ])).toMatchObject({ open: 4, onTrack: 1, onTrackRate: 25, completed: 0, onTimeRate: null })
  })

  it('uses the original deadline and excludes completions without dates from the rate', () => {
    const lateWithRevision = { ...project('completed', '2026-06-16'), revisedEndDate: '2026-06-20' }
    expect(projectDeliveryMetrics([
      project('completed', '2026-06-14'), project('completed', '2026-06-15'),
      lateWithRevision,
      project('completed'), project('completed', 'unknown'),
    ])).toEqual({
      open: 0, onTrack: 0, onTrackRate: null, completed: 5, datedCompletions: 3, completedOnTime: 2, onTimeRate: 67,
    })
  })
})
