import type { Project } from '../../types'

export function DemoDataNotice({ projects }: { projects: readonly Project[] }) {
  const demoCount = projects.filter(project => /\[DEMO\]/i.test(project.title)).length
  if (demoCount === 0) return null

  return (
    <p className="mb-4 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-950">
      <strong>Demonstration data.</strong>{' '}
      {demoCount === projects.length
        ? 'The published projects are sample records for testing the portal.'
        : 'Projects marked [DEMO] are sample records for testing the portal.'}
    </p>
  )
}
