import { describe, expect, it } from 'vitest'
import type { Project, Report } from '../../types'
import { matchProjectLocation, searchReports } from '../publicSearch'

const projects = [
  { id: 'qa-main', road: 'Mahatma Gandhi Road', locality: 'Shivajinagar, Pune' },
  { id: 'qa-next', road: 'Mahatma Gandhi Road', locality: 'Deccan, Pune' },
  { id: 'qa-shorter', road: 'Gandhi Road', locality: 'Deccan, Pune' },
  { id: 'qa-bapatla', road: 'QA Bapatla Corridor', locality: 'Bapatla, Bapatla district, Andhra Pradesh' },
  { id: 'qa-repalle', road: 'QA Repalle Corridor', locality: 'Repalle, Bapatla district, Andhra Pradesh' },
  { id: 'qa-other', road: 'Indiranagar 100ft Road', locality: 'Kakinada, Andhra Pradesh' },
] as Project[]

const reports = [
  { id: 'one', referenceId: 'GRV-2026-AABB', projectId: 'qa-main', title: 'Community report', locationDescription: 'Location withheld', category: 'road_damage' },
  { id: 'two', referenceId: 'GRV-2026-CCDD', projectId: 'qa-next', title: 'Community report', locationDescription: 'Location withheld', category: 'water_disruption' },
  { id: 'three', referenceId: 'GRV-2026-EEFF', title: 'Community report', locationDescription: 'Location withheld', category: 'environmental' },
] as Report[]

describe('public report search', () => {
  const projectsById = new Map(projects.map(project => [project.id, project]))

  it('returns every linked-road match without guessing the location of an unlinked report', () => {
    expect(searchReports(reports, projectsById, 'mahatma GANDHI rd.')).toEqual(reports.slice(0, 2))
    expect(searchReports(reports, projectsById, 'location withheld')).toEqual([])
  })

  it('prioritizes exact references and never returns stale results for an unknown reference', () => {
    expect(searchReports(reports, projectsById, ' grv-2026-aabb ')).toEqual([reports[0]])
    expect(searchReports(reports, projectsById, 'GRV-DOES-NOT-EXIST')).toEqual([])
    expect(searchReports(reports, projectsById, '!!!')).toEqual([])
  })
})

describe('assistant road and locality matching', () => {
  it('matches the full road name and avoids shorter unrelated roads', () => {
    expect(matchProjectLocation('What work is happening on Mahatma Gandhi Rd.?', projects)?.projects)
      .toEqual(projects.slice(0, 2))
  })

  it('uses the specific district over a state mentioned in the same query', () => {
    expect(matchProjectLocation('What road work is happening in Bapatla district, Andhra Pradesh?', projects)?.projects)
      .toEqual(projects.slice(3, 5))
  })

  it('does not substitute a different road when no stored location matches', () => {
    expect(matchProjectLocation('What work is happening on Unknown Street?', projects)).toBeUndefined()
  })
})
