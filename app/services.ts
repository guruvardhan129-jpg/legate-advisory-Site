export const serviceNames = [
  "General enquiry", "IT Consulting", "BI & Analytics Modernization",
  "Data Engineering & Integration", "BI & Data Platform Migration", "IT Infrastructure", "Managed IT Services",
] as const;
export type Service = typeof serviceNames[number];

// Keep display labels consistent across cards, details and the enquiry selector.
// Stored category values are unchanged, preserving existing submissions.
export const serviceLabels: Record<Service, string> = {
  "General enquiry": "General Enquiry",
  "IT Consulting": "IT Consulting",
  "BI & Analytics Modernization": "Business Intelligence",
  "Data Engineering & Integration": "Data Engineering",
  "BI & Data Platform Migration": "BI & Data Platform Migration",
  "IT Infrastructure": "IT Infrastructure",
  "Managed IT Services": "Managed IT Services",
};

// Accept enquiries from a browser that was open before the services were merged.
export const enquiryServiceNames = [...serviceNames, "Legacy Reporting Migration", "Microsoft Fabric Migration"] as const;
export function canonicalService(value: string): string {
  return value === "Legacy Reporting Migration" || value === "Microsoft Fabric Migration" ? serviceNames[4] : value;
}
