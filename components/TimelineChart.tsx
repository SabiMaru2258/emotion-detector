'use client';

import { SessionEvent, Emotion } from '@/lib/types';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import { format } from 'date-fns';

interface TimelineChartProps {
  events: SessionEvent[];
  emotionDistribution?: Record<Emotion, number>;
}

const emotionColors: Record<Emotion, string> = {
  happy: '#eab308',
  sad: '#3b82f6',
  angry: '#ef4444',
  surprised: '#a855f7',
  neutral: '#6b7280',
  fear: '#f97316',
  disgust: '#22c55e',
};

const COLORS = ['#eab308', '#3b82f6', '#ef4444', '#a855f7', '#6b7280', '#f97316', '#22c55e'];

export default function TimelineChart({ events, emotionDistribution }: TimelineChartProps) {
  if (events.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6 border-2 border-gray-200">
        <h3 className="text-lg font-semibold text-gray-700 mb-4">Emotion Timeline</h3>
        <div className="text-center py-12 text-gray-500">
          No data yet. Start detection to see your emotion timeline.
        </div>
      </div>
    );
  }

  // Prepare timeline data (sample every N events to avoid overcrowding)
  const sampleRate = Math.max(1, Math.floor(events.length / 50));
  const timelineData = events
    .filter((_, index) => index % sampleRate === 0)
    .map((event) => ({
      time: format(new Date(event.timestamp), 'HH:mm:ss'),
      timestamp: event.timestamp,
      emotion: event.emotion,
      confidence: Math.round(event.confidence * 100),
    }));

  // Prepare distribution data for pie chart
  const distributionData = emotionDistribution
    ? Object.entries(emotionDistribution)
        .filter(([_, count]) => count > 0)
        .map(([emotion, count]) => ({
          name: emotion,
          value: count,
        }))
    : [];

  return (
    <div className="space-y-6">
      {/* Timeline Line Chart */}
      <div className="bg-white rounded-lg shadow-lg p-6 border-2 border-gray-200">
        <h3 className="text-lg font-semibold text-gray-700 mb-4">Emotion Timeline</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={timelineData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="time"
              tick={{ fontSize: 12 }}
              interval="preserveStartEnd"
            />
            <YAxis
              tick={{ fontSize: 12 }}
              label={{ value: 'Confidence %', angle: -90, position: 'insideLeft' }}
            />
            <Tooltip
              contentStyle={{ backgroundColor: '#fff', border: '1px solid #ccc' }}
              formatter={(value: number) => [`${value}%`, 'Confidence']}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="confidence"
              stroke="#8884d8"
              strokeWidth={2}
              dot={{ r: 3 }}
              name="Confidence"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Distribution Charts */}
      {distributionData.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Bar Chart */}
          <div className="bg-white rounded-lg shadow-lg p-6 border-2 border-gray-200">
            <h3 className="text-lg font-semibold text-gray-700 mb-4">Emotion Distribution</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={distributionData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="value" fill="#8884d8">
                  {distributionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Pie Chart */}
          <div className="bg-white rounded-lg shadow-lg p-6 border-2 border-gray-200">
            <h3 className="text-lg font-semibold text-gray-700 mb-4">Emotion Breakdown</h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={distributionData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {distributionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}

