export interface Category {
  id: string;
  name: string;
  description: string;
  iconName: string; // Used to dynamic render Lucide icon
  defaultSeverity: "low" | "medium" | "high";
  suggestedDepartment: string;
}

export const CATEGORIES: Category[] = [
  {
    id: "potholes",
    name: "Pothole / Road Damage",
    description: "Damaged roads, potholes, craters, and dangerous cracks on street surfaces.",
    iconName: "FlameKindling", // or "Road" or similar (we can map it to special elements or Lucide icons)
    defaultSeverity: "high",
    suggestedDepartment: "Municipal Road Works Department (PWD)"
  },
  {
    id: "garbage",
    name: "Garbage Dumping",
    description: "Overflowing public bins, toxic waste, or unauthorized trash piles in residential areas.",
    iconName: "Trash2",
    defaultSeverity: "medium",
    suggestedDepartment: "Solid Waste Management (SWM)"
  },
  {
    id: "water_leakage",
    name: "Water Leakage",
    description: "Burst main water pipes, overflowing public taps, or massive fresh water wastage.",
    iconName: "Droplets",
    defaultSeverity: "medium",
    suggestedDepartment: "Water Supply & Sewerage Board (BWSSB / DJB)"
  },
  {
    id: "drainage",
    name: "Drainage / Sewage",
    description: "Choked storm drains, overflowing sewer water, open sewage chambers.",
    iconName: "Waves",
    defaultSeverity: "high",
    suggestedDepartment: "Sewerage & Sanitation Division"
  },
  {
    id: "streetlights",
    name: "Broken Streetlight",
    description: "Non-functioning streetlights, exposed live electrical wires, or broken poles.",
    iconName: "Lightbulb",
    defaultSeverity: "medium",
    suggestedDepartment: "Public Electrical & Lighting Department"
  },
  {
    id: "footpath",
    name: "Damaged Footpath / Pedestrian Path",
    description: "Broken walking pavement tiles, open utility pits on footpaths, or encroachments.",
    iconName: "Footprints",
    defaultSeverity: "low",
    suggestedDepartment: "Ward Urban Infra Department"
  },
  {
    id: "other",
    name: "Other Civic Concern",
    description: "Any other municipal issue not listed above.",
    iconName: "AlertTriangle",
    defaultSeverity: "medium",
    suggestedDepartment: "Grievance Redressal Cell"
  }
];
