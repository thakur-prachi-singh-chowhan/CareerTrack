import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getDashboardStats } from './dashboardStats.js'

test('dashboard statistics preserve API totals and derive Offer count', () => {
  const apiStats = {
    totalApplications: 5,
    applied: 2,
    interviews: 1,
    selected: 1,
    rejected: 1,
  }
  const applications = [
    { status: 'Applied' },
    { status: 'Offer' },
    { status: 'Interview' },
    { status: 'Offer' },
    { status: 'Rejected' },
  ]

  assert.deepEqual(getDashboardStats(apiStats, applications), {
    ...apiStats,
    offers: 2,
  })
})

test('dashboard reports zero Offers when there are no applications', () => {
  assert.equal(getDashboardStats({ totalApplications: 0 }, []).offers, 0)
})
