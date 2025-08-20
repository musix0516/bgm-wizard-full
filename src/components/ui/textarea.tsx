import * as React from "react";
export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className="", ...props }, ref) => (
    <textarea ref={ref} className={`w-full border rounded-xl px-3 py-2 text-sm bg-white dark:bg-neutral-950 border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 ${className}`} {...props} />
  )
);
Textarea.displayName = "Textarea";
export default Textarea;
