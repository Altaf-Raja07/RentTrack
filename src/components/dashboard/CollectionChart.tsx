"use client";

import { BarChart3 } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipContentProps,
} from "recharts";

import { Badge } from "@/components/ui/Badge";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatCompactCurrency, formatCurrency } from "@/lib/format";
import type { MonthlyCollectionPoint } from "@/types/dashboard";

const COLLECTED_COLOR = "#059669";
const COLLECTED_STROKE = "#047857";
const PENDING_COLOR = "#fbbf24";
const PENDING_STROKE = "#d97706";
const BAR_RADIUS: [number, number, number, number] = [6, 6, 0, 0];
const DIMMED_BAR_OPACITY = 0.42;

/** Build a round-numbered Y axis scale (e.g. 0, 50k, 1L, 1.5L, 2L, 2.5L). */
function getNiceScale(maxValue: number, intervals = 5): { max: number; ticks: number[] } {
  if (maxValue <= 0) {
    return { max: 100, ticks: [0, 20, 40, 60, 80, 100] };
  }

  const roughStep = maxValue / intervals;
  const magnitude = 10 ** Math.floor(Math.log10(roughStep));
  const residual = roughStep / magnitude;
  const niceResidual =
    residual <= 1 ? 1 : residual <= 2 ? 2 : residual <= 2.5 ? 2.5 : residual <= 5 ? 5 : 10;
  const step = niceResidual * magnitude;
  const max = Math.ceil(maxValue / step) * step;

  const ticks: number[] = [];
  for (let value = 0; value <= max + step / 2; value += step) {
    ticks.push(Math.round(value * 100) / 100);
  }
  return { max, ticks };
}

function CollectionTooltipContent({ active, payload }: TooltipContentProps) {
  if (!active || !payload || payload.length === 0) return null;

  const point = payload[0]?.payload as MonthlyCollectionPoint | undefined;
  if (!point) return null;

  return (
    <div className="rounded-lg border border-line bg-surface px-3 py-2.5 shadow-raised">
      <p className="text-xs font-semibold text-ink">{point.fullLabel}</p>
      {point.hasActivity ? (
        <dl className="mt-1.5 space-y-1 text-xs">
          <div className="flex items-center justify-between gap-6">
            <dt className="flex items-center gap-1.5 text-ink-muted">
              <span
                aria-hidden="true"
                className="size-2 rounded-full"
                style={{ backgroundColor: COLLECTED_COLOR }}
              />
              Collected
            </dt>
            <dd className="font-semibold text-ink tabular-nums">
              {formatCurrency(point.collected)}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-6">
            <dt className="flex items-center gap-1.5 text-ink-muted">
              <span
                aria-hidden="true"
                className="size-2 rounded-full"
                style={{ backgroundColor: PENDING_COLOR }}
              />
              Pending
            </dt>
            <dd className="font-semibold text-ink tabular-nums">
              {formatCurrency(point.pending)}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-6 border-t border-line pt-1">
            <dt className="text-ink-muted">Billed</dt>
            <dd className="font-medium text-ink-muted tabular-nums">
              {formatCurrency(point.billed)}
            </dd>
          </div>
        </dl>
      ) : (
        <p className="mt-1 text-xs text-ink-muted">
          No rent recorded for this month.
        </p>
      )}
    </div>
  );
}

export interface CollectionChartSummary {
  collected: number;
  pending: number;
  billed: number;
}

export interface CollectionChartProps {
  data: MonthlyCollectionPoint[];
  /** Selected reporting month, e.g. "December 2026". */
  selectedMonthLabel: string;
  /** Selected month figures shown above the chart. */
  summary: CollectionChartSummary;
}

/**
 * Bar chart comparing monthly rent collected against pending rent. The
 * selected reporting month is highlighted and its figures are summarised
 * above the chart; months without rent records stay in the series as zero
 * values and are called out in the tooltip.
 */
export function CollectionChart({
  data,
  selectedMonthLabel,
  summary,
}: CollectionChartProps) {
  const hasAnyActivity = data.some((point) => point.hasActivity);
  const hasSelectedPoint = data.some((point) => point.isSelected);
  const firstMonthLabel = data[0]?.fullLabel ?? "";
  const lastMonthLabel = data[data.length - 1]?.fullLabel ?? "";
  const highestAmount = data.reduce(
    (highest, point) => Math.max(highest, point.collected, point.pending),
    0,
  );
  const yAxis = getNiceScale(highestAmount);

  return (
    <Card className="flex h-full flex-col overflow-hidden">
      <CardHeader className="flex-row flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle>Monthly collection</CardTitle>
            <Badge variant="outline">Demo</Badge>
          </div>
          <CardDescription>
            Rent collected vs pending over the last six months.
            {hasSelectedPoint
              ? " The selected month is highlighted."
              : null}
          </CardDescription>
        </div>
        {hasAnyActivity ? (
          <div
            aria-hidden="true"
            className="flex items-center gap-4 pt-0.5 text-xs font-medium text-ink-muted"
          >
            <span className="flex items-center gap-1.5">
              <span
                className="size-2 rounded-full"
                style={{ backgroundColor: COLLECTED_COLOR }}
              />
              Collected
            </span>
            <span className="flex items-center gap-1.5">
              <span
                className="size-2 rounded-full"
                style={{ backgroundColor: PENDING_COLOR }}
              />
              Pending
            </span>
          </div>
        ) : null}
      </CardHeader>

      {!hasAnyActivity ? (
        <EmptyState
          icon={BarChart3}
          title="No collection data yet"
          description="Monthly rent collection will appear here once rent is recorded and payments are made."
        />
      ) : (
        <div className="flex flex-1 flex-col px-6 pb-6 pt-5">
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
            <div className="min-w-0">
              <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-ink-subtle">
                Selected month
              </p>
              <p className="mt-0.5 text-sm font-semibold text-ink">
                {selectedMonthLabel}
              </p>
            </div>
            <dl className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
              <div>
                <dt className="text-xs text-ink-subtle">Collected</dt>
                <dd className="mt-0.5 font-semibold text-ink tabular-nums">
                  {formatCurrency(summary.collected)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-ink-subtle">Pending</dt>
                <dd className="mt-0.5 font-semibold text-ink tabular-nums">
                  {formatCurrency(summary.pending)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-ink-subtle">Billed</dt>
                <dd className="mt-0.5 font-semibold text-ink tabular-nums">
                  {formatCurrency(summary.billed)}
                </dd>
              </div>
            </dl>
          </div>

          <div
            role="img"
            aria-label={`Bar chart of rent collected and pending from ${firstMonthLabel} to ${lastMonthLabel}.${
              hasSelectedPoint ? ` ${selectedMonthLabel} is highlighted.` : ""
            } Exact values are listed in the data table that follows.`}
            className="mt-4 min-h-[272px] w-full min-w-0 flex-1"
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data}
                margin={{ top: 8, right: 4, left: -8, bottom: 0 }}
                barGap={4}
              >
                <CartesianGrid
                  vertical={false}
                  stroke="#e2e8f0"
                  strokeDasharray="3 3"
                />
                <XAxis
                  dataKey="monthLabel"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#64748b", fontSize: 12 }}
                  dy={8}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  width={52}
                  domain={[0, yAxis.max]}
                  ticks={yAxis.ticks}
                  tick={{ fill: "#94a3b8", fontSize: 12 }}
                  tickFormatter={(value) => formatCompactCurrency(Number(value))}
                />
                <Tooltip
                  cursor={{ fill: "rgba(148, 163, 184, 0.12)" }}
                  content={CollectionTooltipContent}
                  isAnimationActive={false}
                  wrapperStyle={{ outline: "none" }}
                />
                <Bar
                  dataKey="collected"
                  name="Collected"
                  fill={COLLECTED_COLOR}
                  radius={BAR_RADIUS}
                  maxBarSize={28}
                  isAnimationActive={false}
                >
                  {data.map((point) => (
                    <Cell
                      key={point.month}
                      fill={COLLECTED_COLOR}
                      fillOpacity={
                        point.isSelected ? 1 : DIMMED_BAR_OPACITY
                      }
                      stroke={point.isSelected ? COLLECTED_STROKE : "none"}
                      strokeWidth={point.isSelected ? 1 : 0}
                    />
                  ))}
                </Bar>
                <Bar
                  dataKey="pending"
                  name="Pending"
                  fill={PENDING_COLOR}
                  radius={BAR_RADIUS}
                  maxBarSize={28}
                  isAnimationActive={false}
                >
                  {data.map((point) => (
                    <Cell
                      key={point.month}
                      fill={PENDING_COLOR}
                      fillOpacity={
                        point.isSelected ? 1 : DIMMED_BAR_OPACITY
                      }
                      stroke={point.isSelected ? PENDING_STROKE : "none"}
                      strokeWidth={point.isSelected ? 1 : 0}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Visually hidden data table for screen readers and no-chart fallback */}
          <div className="sr-only">
            <table>
              <caption>
                Monthly rent collection and pending amounts (demo data)
              </caption>
              <thead>
                <tr>
                  <th scope="col">Month</th>
                  <th scope="col">Collected</th>
                  <th scope="col">Pending</th>
                  <th scope="col">Billed</th>
                </tr>
              </thead>
              <tbody>
                {data.map((point) => (
                  <tr key={point.month}>
                    <th scope="row">
                      {point.fullLabel}
                      {point.isSelected ? " (selected month)" : ""}
                    </th>
                    <td>{formatCurrency(point.collected)}</td>
                    <td>{formatCurrency(point.pending)}</td>
                    <td>{formatCurrency(point.billed)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </Card>
  );
}
