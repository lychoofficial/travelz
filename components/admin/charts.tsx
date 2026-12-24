'use client'

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import { formatINR } from '@/lib/format'

const axisStyle = { fontSize: 11, fill: '#777f79' }
const tooltipStyle = {
  borderRadius: 14,
  border: '1px solid #dfe3d8',
  background: '#ffffff',
  boxShadow: '0 18px 40px -24px rgba(16,46,41,0.45)',
  fontSize: 12,
  padding: '10px 12px',
}

export function RevenueChart({ data }: { data: { month: string; revenue: number; bookings: number }[] }) {
  return (
    <div className="h-[260px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
          <defs>
            <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#174e43" stopOpacity={0.28} />
              <stop offset="100%" stopColor="#174e43" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="#e8ebe3" strokeDasharray="3 5" />
          <XAxis dataKey="month" tickLine={false} axisLine={false} tick={axisStyle} dy={6} />
          <YAxis
            tickLine={false}
            axisLine={false}
            tick={axisStyle}
            tickFormatter={(value: number) => formatINR(value, { compact: true })}
            width={58}
          />
          <Tooltip
            contentStyle={tooltipStyle}
            labelStyle={{ color: '#102e29', fontWeight: 600, marginBottom: 2 }}
            formatter={(value, name) => [
              name === 'revenue' ? formatINR(Number(value)) : String(value),
              name === 'revenue' ? 'Verified revenue' : 'Confirmed bookings',
            ]}
          />
          <Area
            type="monotone"
            dataKey="revenue"
            stroke="#174e43"
            strokeWidth={2.2}
            fill="url(#revenueFill)"
            activeDot={{ r: 4, fill: '#174e43', stroke: '#d9ef9b', strokeWidth: 3 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

export function EnquiryChart({ data }: { data: { month: string; enquiries: number; converted: number }[] }) {
  return (
    <div className="h-[260px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -10, bottom: 0 }} barGap={4}>
          <CartesianGrid vertical={false} stroke="#e8ebe3" strokeDasharray="3 5" />
          <XAxis dataKey="month" tickLine={false} axisLine={false} tick={axisStyle} dy={6} />
          <YAxis tickLine={false} axisLine={false} tick={axisStyle} width={46} />
          <Tooltip
            contentStyle={tooltipStyle}
            labelStyle={{ color: '#102e29', fontWeight: 600, marginBottom: 2 }}
            cursor={{ fill: 'rgba(23, 78, 67, 0.05)' }}
            formatter={(value, name) => [
              String(value),
              name === 'enquiries' ? 'New enquiries' : 'Converted to bookings',
            ]}
          />
          <Bar dataKey="enquiries" fill="#b9c9bc" radius={[5, 5, 0, 0]} maxBarSize={22} />
          <Bar dataKey="converted" fill="#174e43" radius={[5, 5, 0, 0]} maxBarSize={22} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
