import type { Project } from '../types'

type DeliveryProject = Pick<Project, 'status' | 'confidenceIndicator' | 'actualEndDate' | 'originalEndDate'>

export function projectDeliveryMetrics(projects: readonly DeliveryProject[]) {
  let open = 0
  let onTrack = 0
  let completed = 0
  let datedCompletions = 0
  let completedOnTime = 0

  for (const project of projects) {
    if (project.status === 'completed') {
      completed++
      const actual = Date.parse(project.actualEndDate ?? '')
      const original = Date.parse(project.originalEndDate)
      if (Number.isFinite(actual) && Number.isFinite(original)) {
        datedCompletions++
        if (actual <= original) completedOnTime++
      }
    } else if (project.status !== 'cancelled') {
      open++
      if (project.status !== 'delayed' && project.confidenceIndicator === 'on_track') onTrack++
    }
  }

  return {
    open, onTrack, completed, datedCompletions, completedOnTime,
    onTrackRate: open ? Math.round(onTrack / open * 100) : null,
    onTimeRate: datedCompletions ? Math.round(completedOnTime / datedCompletions * 100) : null,
  }
}
