import { REPORT_CATEGORY_LABELS, type Project, type Report } from '../types'

export function normalizeSearch(value: string) {
  return value.normalize('NFKC').toLowerCase().replace(/\./g, '')
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim().replace(/\brd\b/g, 'road')
}

export function findReportByReference(reports: readonly Report[], reference: string) {
  const query = reference.trim().toLowerCase()
  return reports.find(report => report.referenceId.toLowerCase() === query || report.id.toLowerCase() === query)
}

export function searchReports(reports: readonly Report[], projects: ReadonlyMap<string, Project>, query: string) {
  if (!query.trim()) return reports
  const exact = findReportByReference(reports, query)
  if (exact) return [exact]
  const normalized = normalizeSearch(query)
  if (!normalized) return []

  return reports.filter(report => {
    const project = report.projectId ? projects.get(report.projectId) : undefined
    const fields = [report.referenceId, report.title, REPORT_CATEGORY_LABELS[report.category],
      report.locationDescription === 'Location withheld' ? '' : report.locationDescription,
      project?.road, project?.locality, project?.ward]
    return fields.some(field => field && normalizeSearch(field).includes(normalized))
  })
}

export function matchProjectLocation(prompt: string, projects: readonly Project[]) {
  const query = ` ${normalizeSearch(prompt)} `
  const matchesPhrase = (value: string) => {
    const phrase = normalizeSearch(value)
    return phrase.length > 1 && query.includes(` ${phrase} `)
  }
  const roads = new Map<string, string>()
  for (const project of projects) {
    if (matchesPhrase(project.road)) roads.set(normalizeSearch(project.road), project.road)
  }
  // Prefer a full road name when a shorter name is part of the same match.
  const exactRoads = [...roads].filter(([key]) => ![...roads.keys()].some(other =>
    other !== key && ` ${other} `.includes(` ${key} `)))
  if (exactRoads.length) {
    const keys = new Set(exactRoads.map(([key]) => key))
    return { kind: 'road' as const, names: exactRoads.map(([, name]) => name),
      projects: projects.filter(project => keys.has(normalizeSearch(project.road))) }
  }

  const localities = new Map<string, { name: string; projects: Project[] }>()
  for (const project of projects) {
    const names = (project.locality || '').split(',').map(part => part.trim())
    for (const name of new Set(names.filter(matchesPhrase))) {
      const key = normalizeSearch(name)
      const entry = localities.get(key) ?? { name, projects: [] }
      if (!entry.projects.includes(project)) entry.projects.push(project)
      localities.set(key, entry)
    }
  }
  const [locality] = [...localities].filter(([key]) => ![...localities.keys()].some(other =>
    other !== key && ` ${other} `.includes(` ${key} `)))
    .map(([, entry]) => entry).sort((a, b) => a.projects.length - b.projects.length || b.name.length - a.name.length)
  if (locality) {
    return { kind: 'locality' as const, names: [locality.name], projects: locality.projects }
  }
}
