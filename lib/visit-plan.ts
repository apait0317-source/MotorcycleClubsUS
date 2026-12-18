export interface VisitPlan {
  fixed: string;
  visits: string;
  perVisit: string;
  hours: string;
}

// An empty fee is unknown. Require an explicit zero for a free activity.
export function estimateYear(plan: VisitPlan) {
  const money = (value: string) => /^\d{1,7}(\.\d{1,2})?$/.test(value) ? Math.round(Number(value) * 100) : undefined;
  const fixed = money(plan.fixed);
  const perVisit = money(plan.perVisit);
  const visits = /^\d{1,4}$/.test(plan.visits) && Number(plan.visits) > 0 ? Number(plan.visits) : undefined;
  const hours = /^\d{1,4}(\.\d{1,2})?$/.test(plan.hours) && Number(plan.hours) > 0 ? Number(plan.hours) : undefined;
  return {
    dollars: visits && fixed !== undefined && perVisit !== undefined ? (fixed + visits * perVisit) / 100 : undefined,
    hours: visits && hours ? Math.round(visits * hours * 100) / 100 : undefined,
  };
}
