import type { Category } from "./catalogue";

export const specificationFields: Record<Category, readonly string[]> = {
  Processors: ["Socket", "Cores", "Threads", "Base clock", "Integrated graphics"],
  Motherboards: ["Socket", "Chipset", "Form factor", "Memory", "Memory slots"],
  Memory: ["Capacity", "Type", "Modules", "Speed"],
  "Graphics cards": ["Memory", "Interface", "Length", "Power connectors"],
  Storage: ["Capacity", "Interface", "Form factor"],
  "Power supplies": ["Power", "Form factor", "Efficiency certification", "Connectors"],
  Cases: ["Form factor", "Motherboard support", "GPU clearance", "Cooler clearance"],
  Cooling: ["Type", "Socket support", "Height", "Radiator size"],
  Monitors: ["Size", "Resolution", "Refresh rate", "Panel type", "Inputs"],
  Keyboards: ["Connection", "Layout", "Switch type"],
  Mice: ["Connection", "Sensor", "Weight"],
  Headsets: ["Type", "Connection", "Microphone"],
};

// Do not reinterpret or discard legacy values. Invalid JSON stays in advanced mode.
export function readSpecificationDraft(text: string): Record<string, string> | null {
  if (text.length > 20000) return null;
  try {
    const value: unknown = JSON.parse(text);
    if (!value || typeof value !== "object" || Array.isArray(value)) return null;
    const entries = Object.entries(value);
    if (entries.length > 50 || entries.some(([key, item]) =>
      !key.trim() || key.length > 100 ||
      ["__proto__", "constructor", "prototype"].includes(key) ||
      typeof item !== "string" || item.length > 1000)) return null;
    return value as Record<string, string>;
  } catch {
    return null;
  }
}

export function updateSpecificationDraft(text: string, key: string, value: string): string | null {
  const current = readSpecificationDraft(text);
  if (!current || !key.trim() || key.length > 100 || value.length > 1000 ||
    ["__proto__", "constructor", "prototype"].includes(key)) return null;
  if (!Object.hasOwn(current, key) && Object.keys(current).length >= 50) return null;
  const next = JSON.stringify({ ...current, [key]: value }, null, 2);
  return next.length <= 20000 ? next : null;
}