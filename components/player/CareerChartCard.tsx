'use client';

import React from 'react';
import { CareerPoint } from '@/types';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { TrendingUp } from 'lucide-react';

export const CareerChartCard: React.FC<{ data: CareerPoint[]; currentValue: string }> = ({ data, currentValue }) => {
  return (
    <div className="bg-[#1A1F2E] rounded-2xl p-5 border border-white/[0.06]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-sm font-bold text-white">Nilai Pasar: {currentValue}</h3>
          <p className="text-[11px] text-textSecondary">Tertinggi: Rp 4.8M (1 Des 2024)</p>
        </div>

        <div className="grid grid-cols-4 gap-2 text-center">
          <div className="bg-[#0F1420] p-2 rounded-xl border border-white/[0.04]">
            <p className="text-[9px] text-textSecondary">Saat Ini</p>
            <p className="text-xs font-extrabold text-white mt-0.5">{currentValue}</p>
          </div>
          <div className="bg-[#0F1420] p-2 rounded-xl border border-white/[0.04]">
            <p className="text-[9px] text-textSecondary">Tertinggi</p>
            <p className="text-xs font-extrabold text-white mt-0.5">Rp 4.8M</p>
          </div>
          <div className="bg-[#0F1420] p-2 rounded-xl border border-white/[0.04]">
            <p className="text-[9px] text-textSecondary">Terendah</p>
            <p className="text-xs font-extrabold text-white mt-0.5">Rp 2.1M</p>
          </div>
          <div className="bg-[#0F1420] p-2 rounded-xl border border-white/[0.04]">
            <p className="text-[9px] text-textSecondary">Pertumbuhan</p>
            <p className="text-xs font-extrabold text-accentGreen mt-0.5 flex items-center justify-center gap-0.5">
              <TrendingUp className="w-2.5 h-2.5" /> +107%
            </p>
          </div>
        </div>
      </div>

      <div className="w-full h-52">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
            <XAxis dataKey="year" stroke="#9AA3B5" fontSize={10} tickLine={false} />
            <YAxis stroke="#9AA3B5" fontSize={10} tickLine={false} unit="M" />
            <Tooltip
              contentStyle={{ backgroundColor: '#0F1420', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px', fontSize: '11px' }}
              formatter={(value: any) => [`Rp ${value} Miliar`, 'Nilai Pasar']}
            />
            <Line
              type="monotone"
              dataKey="value"
              stroke="#4C6EF5"
              strokeWidth={3}
              dot={{ r: 5, fill: '#3B5BDB', stroke: '#FFFFFF', strokeWidth: 2 }}
              activeDot={{ r: 7, fill: '#2ECC71' }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};