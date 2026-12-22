"use client";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import type { MonthlyActivity } from "@/lib/reports";

export function ActivityChart({ activity }: { activity: MonthlyActivity[] }) {
  return <div className="chart" role="img" aria-label="Order activity over the last six calendar months">
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={activity} margin={{top:12,right:12,left:0,bottom:0}}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e1e4e9"/>
        <XAxis dataKey="month" tickLine={false} axisLine={false}/>
        <YAxis allowDecimals={false} tickLine={false} axisLine={false}/>
        <Tooltip/>
        <Bar dataKey="orders" name="Orders" fill="#315efa" radius={[5,5,0,0]}/>
      </BarChart>
    </ResponsiveContainer>
  </div>;
}

