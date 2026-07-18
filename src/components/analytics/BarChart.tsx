import React from 'react';

interface BarChartProps {
  data: { label: string; value: number }[];
  color?: string;
  formatValue?: (value: number) => string;
}

const BarChart: React.FC<BarChartProps> = ({
  data,
  color = '#3B82F6',
  formatValue = (v) => v.toLocaleString(),
}) => {
  const maxValue = Math.max(...data.map((d) => d.value), 1);

  return (
    <div className="space-y-3">
      {data.map((item) => (
        <div key={item.label}>
          <div className="flex justify-between text-sm mb-1">
            <span className="text-[#9CA3AF]">{item.label}</span>
            <span className="text-white font-medium">{formatValue(item.value)}</span>
          </div>
          <div className="h-3 bg-[#1F2937] rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${(item.value / maxValue) * 100}%`,
                backgroundColor: color,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
};

export default BarChart;
