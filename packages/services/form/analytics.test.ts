import { strict as assert } from "node:assert";
import { test } from "node:test";
import { analyticsWindow, summarizeResponses } from "./analytics";

const now = new Date("2026-01-03T00:05:00Z");
const { dates } = analyticsWindow(7, now);
const open = { formId: "1", title: "Feedback", expiryTime: new Date("2026-01-04T00:00:00Z") };

test("UTC windows include today, even across a calendar year", () => {
  assert.equal(dates[0], "2025-12-28");
  for (const days of [7, 30, 90]) {
    const result = analyticsWindow(days, now);
    assert.equal(result.dates.length, days);
    assert.equal(result.dates.at(-1), "2026-01-03");
    assert.equal(result.start.toISOString(), result.dates[0] + "T00:00:00.000Z");
  }
});

test("empty workspaces still return all daily buckets", () => {
  const result = summarizeResponses([], dates, now);
  assert.deepEqual(
    result.daily,
    dates.map((date) => ({ date, responses: 0 })),
  );
  assert.deepEqual(result.perForm, []);
  assert.deepEqual(result.totals, { forms: 0, openForms: 0, responses: 0, periodResponses: 0 });
});

test("count each form once, separate lifetime totals and retain zero-response forms", () => {
  const older = new Date("2025-10-22T12:01:00Z");
  const result = summarizeResponses(
    [
      { ...open, date: "2026-01-03", responses: 2, lastResponseAt: now },
      { ...open, date: null, responses: 9, lastResponseAt: older },
      {
        ...open,
        date: "2025-12-28",
        responses: 1,
        lastResponseAt: new Date("2025-12-28T08:00:00Z"),
      },
      { ...open, formId: "2", expiryTime: now, date: null, responses: 0, lastResponseAt: null },
      { ...open, formId: "3", date: "2026-01-03", responses: 5, lastResponseAt: now },
    ],
    dates,
    now,
  );
  assert.deepEqual(result.totals, { forms: 3, openForms: 2, responses: 17, periodResponses: 8 });
  assert.deepEqual(
    result.daily.map((row) => row.responses),
    [1, 0, 0, 0, 0, 0, 7],
  );
  assert.deepEqual(
    result.perForm.map((row) => row.formId),
    ["3", "1", "2"],
  );
  assert.equal(result.perForm[1]?.lastResponseAt, now);
  assert.equal(result.perForm[1]?.responses, 12);
  assert.equal(result.perForm[1]?.periodResponses, 3);
  assert.equal(result.perForm[2]?.lastResponseAt, null);
  assert.equal(result.perForm[2]?.open, false);
});
