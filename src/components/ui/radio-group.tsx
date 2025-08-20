import * as React from "react";
type Ctx = { value?: string; onChange?: (v: string)=>void };
const Ctx = React.createContext<Ctx>({});
export const RadioGroup: React.FC<{ value?: string; onValueChange?: (v:string)=>void; className?: string }> = ({ value, onValueChange, className="", children }) => {
  return <Ctx.Provider value={{ value, onChange: onValueChange }}><div className={className}>{children}</div></Ctx.Provider>;
};
export const RadioGroupItem: React.FC<{ value: string; id?: string }> = ({ value, id }) => {
  const ctx = React.useContext(Ctx);
  const checked = ctx.value === value;
  return (
    <label htmlFor={id} className="inline-flex items-center gap-2 cursor-pointer">
      <input id={id} type="radio" className="accent-blue-600" checked={!!checked} onChange={()=>ctx.onChange?.(value)} />
    </label>
  );
};
