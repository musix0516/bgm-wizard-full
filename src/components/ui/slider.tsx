import * as React from "react";
export const Slider: React.FC<{ value: number[]; min?: number; max?: number; step?: number; onValueChange?: (v:number[])=>void; className?: string }> = ({ value, min=0, max=100, step=1, onValueChange, className="" }) => {
  const v = value?.[0] ?? 0;
  return <input type="range" min={min} max={max} step={step} value={v} onChange={(e)=> onValueChange?.([Number(e.target.value)])} className={`w-full ${className}`} />;
};
