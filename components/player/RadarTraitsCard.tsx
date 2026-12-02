'use client';

import React from 'react';
import { PlayerTrait } from '@/types';
import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { Info } from 'lucide-react';

export const RadarTraitsCard: React.FC<{ traits: PlayerTrait[]; position: string }> = ({ traits, position }) => {
  return (
    <div className="bg-[#1A1F2E] rounded-2xl p-5 border border-white/[0.06] flex flex-col justify-between h-full">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5">
          <h3 className="text-sm font-bold text-white">Ciri Pemain (Player Traits)</h3>
          <Info className="w-3.5 h-3.5 text-textSecondary cursor-pointer" />
        </div>
      </div>
      <p className="text-[11px] text-textSecondary mb-4">Statistik dibanding pemain lain di posisi {position}</p>

      <div className="w-full h-64">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart cx="50%" cy="50%" outerRadius="75%" data={traits}>
            <PolarGrid stroke="rgba(255, 255, 255, 0.1)" />
            <PolarAngleAxis dataKey="subject" tick={{ fill: '#9AA3B5', fontSize: 10, fontWeight: 600 }} />
            <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="none" />
            <Radar name="Pemain" dataKey="value" stroke="#3B5BDB" fill="#3B5BDB" fillOpacity={0.65} />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};