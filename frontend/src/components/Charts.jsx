import React from 'react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer, LineChart, Line, CartesianGrid } from 'recharts';
import { motion } from 'framer-motion';

const COLORS = {
  ERROR: '#ef4444',
  WARNING: '#eab308',
  INFO: '#3b82f6',
  DEBUG: '#71717a'
};

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass-panel p-4 bg-surface/95 backdrop-blur-md text-sm border-border shadow-2xl">
        <p className="font-semibold mb-2 text-zinc-100">{label}</p>
        {payload.map((entry, index) => (
          <p key={index} style={{ color: entry.color }} className="font-medium flex items-center gap-2">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }}></span>
            {entry.name}: <span className="text-zinc-100 ml-1">{entry.value}</span>
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export const DistributionChart = ({ data }) => {
  const pieData = Object.entries(data)
    .filter(([_, value]) => value > 0)
    .map(([name, value]) => ({ name, value }));

  return (
    <div className="glass-panel p-6 h-full flex flex-col group hover:border-border-hover transition-colors">
      <h3 className="text-zinc-400 text-sm font-medium mb-4 uppercase tracking-wide">Log Distribution</h3>
      <div className="flex-grow min-h-[200px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={pieData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={80}
              paddingAngle={4}
              dataKey="value"
              stroke="none"
            >
              {pieData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[entry.name] || COLORS.INFO} />
              ))}
            </Pie>
            <RechartsTooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export const TopIssuesChart = ({ data }) => {
  return (
    <div className="glass-panel p-6 h-full flex flex-col group hover:border-border-hover transition-colors">
      <h3 className="text-zinc-400 text-sm font-medium mb-4 uppercase tracking-wide">Top Frequent Issues</h3>
      <div className="flex-grow min-h-[200px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ left: 10, right: 20 }}>
            <XAxis type="number" hide />
            <YAxis dataKey="message" type="category" width={180} tick={{ fill: '#71717a', fontSize: 11 }} axisLine={false} tickLine={false} />
            <RechartsTooltip content={<CustomTooltip />} />
            <Bar dataKey="count" fill="#818cf8" radius={[0, 4, 4, 0]} barSize={20} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export const TimeSeriesChart = ({ data }) => {
  return (
    <div className="glass-panel p-6 h-full flex flex-col group hover:border-border-hover transition-colors min-h-[300px]">
      <h3 className="text-zinc-400 text-sm font-medium mb-4 uppercase tracking-wide">Log Frequency Over Time</h3>
      <div className="flex-grow">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
            <XAxis dataKey="time" tick={{ fill: '#71717a', fontSize: 11 }} tickMargin={12} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#71717a', fontSize: 11 }} axisLine={false} tickLine={false} />
            <RechartsTooltip content={<CustomTooltip />} />
            <Line type="monotone" dataKey="count" stroke="#818cf8" strokeWidth={3} dot={{ fill: '#121214', stroke: '#818cf8', strokeWidth: 2, r: 4 }} activeDot={{ r: 6, fill: '#818cf8', stroke: '#121214' }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
