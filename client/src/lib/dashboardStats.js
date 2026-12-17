export function getDashboardStats(stats, applications) {
  return {
    ...stats,
    offers: applications.filter((application) => application.status === 'Offer').length,
  }
}
