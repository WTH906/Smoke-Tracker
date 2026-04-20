import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  ReferenceLine,
} from "recharts";

const CIG_COLOR = "#e8a44a";
const SPLIFF_COLOR = "#6abf69";

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const cigs = payload.find((p) => p.dataKey === "cigarettes")?.value || 0;
  const spliffs = payload.find((p) => p.dataKey === "spliffs")?.value || 0;
  return (
    <div className="chart-tooltip">
      <div className="chart-tooltip-title">{label}</div>
      <div className="chart-tooltip-row">
        <span className="dot" style={{ background: CIG_COLOR }} />
        Cigarettes: {cigs}
      </div>
      <div className="chart-tooltip-row">
        <span className="dot" style={{ background: SPLIFF_COLOR }} />
        Spliffs: {spliffs}
      </div>
      <div className="chart-tooltip-total">Total: {cigs + spliffs}</div>
    </div>
  );
}

export default function SmokingChart({ data, title, labelKey = "label", target, onBarClick }) {
  if (!data || data.length === 0) return null;

  const maxVal = Math.max(...data.map((d) => d.cigarettes + d.spliffs), target || 1, 1);

  const handleClick = (payload) => {
    if (onBarClick && payload?.activePayload?.[0]?.payload) {
      onBarClick(payload.activePayload[0].payload);
    }
  };

  return (
    <div className="chart-section">
      <h2 className="section-title">{title}</h2>
      <div className="chart-container">
        <ResponsiveContainer width="100%" height={220}>
          <BarChart
            data={data}
            margin={{ top: 8, right: 4, left: -20, bottom: 0 }}
            barCategoryGap="20%"
            onClick={handleClick}
            style={{ cursor: onBarClick ? "pointer" : "default" }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="rgba(255,255,255,0.06)"
            />
            <XAxis
              dataKey={labelKey}
              tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              allowDecimals={false}
              domain={[0, Math.ceil(maxVal * 1.2)]}
              tick={{ fill: "rgba(255,255,255,0.3)", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(255,255,255,0.04)" }} />

            {target > 0 && (
              <ReferenceLine
                y={target}
                stroke="#e8a44a"
                strokeDasharray="6 4"
                strokeOpacity={0.5}
                label={{
                  value: `Target: ${target}`,
                  position: "right",
                  fill: "rgba(232,164,74,0.6)",
                  fontSize: 10,
                }}
              />
            )}

            <Bar
              dataKey="cigarettes"
              stackId="a"
              fill={CIG_COLOR}
              radius={[0, 0, 0, 0]}
              name="Cigarettes"
            />
            <Bar
              dataKey="spliffs"
              stackId="a"
              fill={SPLIFF_COLOR}
              radius={[3, 3, 0, 0]}
              name="Spliffs"
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="chart-legend">
        <span><span className="dot" style={{ background: CIG_COLOR }} /> Cigarettes</span>
        <span><span className="dot" style={{ background: SPLIFF_COLOR }} /> Spliffs</span>
        {onBarClick && <span className="chart-hint">Tap a bar to edit</span>}
      </div>
    </div>
  );
}
