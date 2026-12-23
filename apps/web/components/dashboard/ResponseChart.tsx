"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type Point = { date: string; responses: number };

const shortDay = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", timeZone: "UTC" });
const fullDay = new Intl.DateTimeFormat("en", {
  month: "long",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

export function ResponseChart({ daily }: { daily: Point[] }) {
  return (
    <div className="h-[230px] w-full min-w-0 sm:h-[260px]">
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        <AreaChart
          data={daily}
          margin={{ top: 12, bottom: 0, right: 18, left: 0 }}
          accessibilityLayer
          aria-label="Responses by day. Use the arrow keys to explore daily counts."
        >
          <defs>
            <linearGradient id="response-fill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#ffda50" stopOpacity={0.92} />
              <stop offset="100%" stopColor="#ffda50" stopOpacity={0.08} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="4 5" stroke="var(--border)" vertical={false} />
          <XAxis
            dataKey="date"
            tickLine={false}
            axisLine={false}
            tickMargin={10}
            minTickGap={24}
            interval="preserveStartEnd"
            tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
            tickFormatter={(value: string) => shortDay.format(new Date(value))}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            width="auto"
            tickMargin={12}
            allowDecimals={false}
            tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
          />
          <Tooltip
            cursor={{ stroke: "var(--foreground)", strokeDasharray: "3 4" }}
            contentStyle={{
              borderRadius: 12,
              border: "1.5px solid var(--foreground)",
              boxShadow: "2px 2px var(--foreground)",
              fontSize: 13,
            }}
            labelStyle={{ color: "var(--muted-foreground)" }}
            labelFormatter={(date) => fullDay.format(new Date(String(date)))}
            formatter={(n) => [
              Number(n).toLocaleString(),
              Number(n) === 1 ? "Response" : "Responses",
            ]}
            isAnimationActive={false}
          />
          <Area
            dataKey="responses"
            type="monotone"
            stroke="var(--foreground)"
            strokeWidth={2.5}
            fill="url(#response-fill)"
            dot={daily.length <= 7 ? { r: 4, strokeWidth: 2, fill: "#ffda50" } : false}
            activeDot={{ r: 5, stroke: "#1c1b18", strokeWidth: 2, fill: "#ffda50" }}
            animationDuration={550}
            isAnimationActive="auto"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
