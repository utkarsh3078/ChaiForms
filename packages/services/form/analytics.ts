const DAY = 86_400_000;

type Bucket = {
  formId: string;
  title: string;
  expiryTime: Date;
  date: string | null;
  responses: number;
  lastResponseAt: Date | null;
};

type FormSummary = Pick<Bucket, "formId" | "title" | "lastResponseAt"> & {
  open: boolean;
  responses: number;
  periodResponses: number;
  daily: { date: string; responses: number }[];
};

// The timestamp columns store UTC. Use calendar days including today, irrespective
// of the API process's local time zone or daylight saving changes.
export function analyticsWindow(days: number, now: Date) {
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const start = new Date(today - (days - 1) * DAY);
  const dates = Array.from({ length: days }, (_, i) =>
    new Date(start.getTime() + i * DAY).toISOString().slice(0, 10),
  );
  return { start, dates };
}

export function summarizeResponses(rows: Bucket[], dates: string[], now: Date) {
  const counts = new Map(dates.map((date) => [date, 0]));
  const forms = new Map<string, FormSummary>();
  let responses = 0;
  let periodResponses = 0;
  for (const row of rows) {
    let form = forms.get(row.formId);
    if (!form) {
      form = {
        formId: row.formId,
        title: row.title,
        open: row.expiryTime > now,
        lastResponseAt: null,
        responses: 0,
        periodResponses: 0,
        daily: [],
      };
      forms.set(row.formId, form);
    }
    responses += row.responses;
    form.responses += row.responses;
    if (row.lastResponseAt && (!form.lastResponseAt || row.lastResponseAt > form.lastResponseAt)) {
      form.lastResponseAt = row.lastResponseAt;
    }
    if (row.date && counts.has(row.date)) {
      counts.set(row.date, (counts.get(row.date) ?? 0) + row.responses);
      form.daily.push({ date: row.date, responses: row.responses });
      form.periodResponses += row.responses;
      periodResponses += row.responses;
    }
  }
  const perForm = Array.from(forms.values()).sort(
    (a, b) =>
      b.periodResponses - a.periodResponses ||
      b.responses - a.responses ||
      a.title.localeCompare(b.title),
  );
  return {
    totals: {
      forms: forms.size,
      openForms: perForm.filter((form) => form.open).length,
      responses,
      periodResponses,
    },
    daily: Array.from(counts, ([date, responses]) => ({ date, responses })),
    perForm,
  };
}
