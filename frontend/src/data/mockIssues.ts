export interface CivicIssue {
  id: string;
  trackingId: string;
  title: string;
  category: string;
  severity: "low" | "medium" | "high";
  suggestedDepartment: string;
  description: string;
  status: "submitted" | "verified" | "assigned" | "in_progress" | "resolved";
  landmark: string;
  city: string;
  ward: string;
  upvotes: number;
  confirmations: number;
  imageUrl: string;
  createdAt: string;
  updatedAt: string;
  userHasUpvoted?: boolean;
  userHasConfirmed?: boolean;
  timeline: {
    status: "submitted" | "verified" | "assigned" | "in_progress" | "resolved";
    date: string;
    description: string;
    active: boolean;
  }[];
}

export const MOCK_ISSUES: CivicIssue[] = [
  {
    id: "iss-1",
    trackingId: "FL-98421",
    title: "Crater-sized pothole near Indiranagar Metro Station",
    category: "potholes",
    severity: "high",
    suggestedDepartment: "Municipal Road Works Department (PWD)",
    description: "Extremely deep pothole right at the turn from the main road. Two-wheelers are slipping constantly, especially during the evening rains. Immediate patching required.",
    status: "in_progress",
    landmark: "Under the Metro pillar 138, Indiranagar 100 Feet Rd",
    city: "Bengaluru",
    ward: "Ward 80 (Hoysala Nagar)",
    upvotes: 42,
    confirmations: 24,
    imageUrl: "https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&w=600&q=80",
    createdAt: "2026-06-24T10:15:00Z",
    updatedAt: "2026-06-26T14:30:00Z",
    userHasUpvoted: false,
    userHasConfirmed: false,
    timeline: [
      { status: "submitted", date: "24 June 2026", description: "Issue successfully reported by citizen.", active: true },
      { status: "verified", date: "24 June 2026", description: "Verified by 20+ nearby residents.", active: true },
      { status: "assigned", date: "25 June 2026", description: "Assigned to Ward Engineer, Indiranagar Sub-division.", active: true },
      { status: "in_progress", date: "26 June 2026", description: "Road repair crew has been dispatched. Material arriving.", active: true },
      { status: "resolved", date: "Pending", description: "Awaiting final road patching completion and verification.", active: false }
    ]
  },
  {
    id: "iss-2",
    trackingId: "FL-34190",
    title: "Huge garbage pile piling up behind Sector 4 Market",
    category: "garbage",
    severity: "medium",
    suggestedDepartment: "Solid Waste Management (SWM)",
    description: "Commercial waste and plastic dumps are being thrown behind the main commercial complex. Stray cattle are spreading it all over the pedestrian pavement.",
    status: "assigned",
    landmark: "Behind Sector 4 Central Market, HSR Layout",
    city: "Bengaluru",
    ward: "Ward 174 (HSR Layout)",
    upvotes: 18,
    confirmations: 11,
    imageUrl: "https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&w=600&q=80",
    createdAt: "2026-06-25T08:20:00Z",
    updatedAt: "2026-06-25T17:00:00Z",
    userHasUpvoted: false,
    userHasConfirmed: false,
    timeline: [
      { status: "submitted", date: "25 June 2026", description: "Issue successfully reported by citizen.", active: true },
      { status: "verified", date: "25 June 2026", description: "Verified by 10+ nearby residents.", active: true },
      { status: "assigned", date: "25 June 2026", description: "Assigned to Solid Waste Management supervisor, HSR Ward.", active: true },
      { status: "in_progress", date: "Pending", description: "Garbage collection truck route scheduled.", active: false },
      { status: "resolved", date: "Pending", description: "Awaiting waste clearance.", active: false }
    ]
  },
  {
    id: "iss-3",
    trackingId: "FL-28912",
    title: "Main water pipe leakage spraying water on lane",
    category: "water_leakage",
    severity: "medium",
    suggestedDepartment: "Water Supply & Sewerage Board (BWSSB / DJB)",
    description: "Drinking water supply pipe has developed a crack. Clean water is spraying about 3 feet high and pooling. It is wasting thousands of liters every supply hour.",
    status: "resolved",
    landmark: "Near Block B pocket gate, Saket",
    city: "New Delhi",
    ward: "Ward 64 (Saket)",
    upvotes: 29,
    confirmations: 15,
    imageUrl: "https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?auto=format&fit=crop&w=600&q=80",
    createdAt: "2026-06-22T06:10:00Z",
    updatedAt: "2026-06-24T11:00:00Z",
    userHasUpvoted: false,
    userHasConfirmed: false,
    timeline: [
      { status: "submitted", date: "22 June 2026", description: "Issue successfully reported by citizen.", active: true },
      { status: "verified", date: "22 June 2026", description: "Verified by 15+ nearby residents.", active: true },
      { status: "assigned", date: "23 June 2026", description: "Assigned to DJB Maintenance Division IV.", active: true },
      { status: "in_progress", date: "23 June 2026", description: "Welding and pipe repair work under progress.", active: true },
      { status: "resolved", date: "24 June 2026", description: "Pipe repaired, leak arrested. Road area dry.", active: true }
    ]
  },
  {
    id: "iss-4",
    trackingId: "FL-87201",
    title: "Sewer line overflow and stagnation near Primary School",
    category: "drainage",
    severity: "high",
    suggestedDepartment: "Sewerage & Sanitation Division",
    description: "Black, smelly sewage water is overflowing from a blocked manhole and standing directly outside the gate of the local primary school. Massive health hazard.",
    status: "verified",
    landmark: "Govt Primary School road, Gachibowli",
    city: "Hyderabad",
    ward: "Ward 104 (Gachibowli)",
    upvotes: 56,
    confirmations: 38,
    imageUrl: "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=600&q=80",
    createdAt: "2026-06-26T12:00:00Z",
    updatedAt: "2026-06-26T15:40:00Z",
    userHasUpvoted: false,
    userHasConfirmed: false,
    timeline: [
      { status: "submitted", date: "26 June 2026", description: "Issue successfully reported by citizen.", active: true },
      { status: "verified", date: "26 June 2026", description: "Verified by community vote threshold.", active: true },
      { status: "assigned", date: "Pending", description: "Awaiting sanitation engineer assignment.", active: false },
      { status: "in_progress", date: "Pending", description: "Suction machine scheduled.", active: false },
      { status: "resolved", date: "Pending", description: "Awaiting block clearance.", active: false }
    ]
  },
  {
    id: "iss-5",
    trackingId: "FL-65111",
    title: "Three streetlights broken - complete darkness at intersection",
    category: "streetlights",
    severity: "medium",
    suggestedDepartment: "Public Electrical & Lighting Department",
    description: "The entire cross junction is completely pitch black after sunset because three streetlights are completely non-functional. Hard for women and elderly walking back home.",
    status: "submitted",
    landmark: "Crossroad near park gate, Sector 15, Vashi",
    city: "Mumbai",
    ward: "Ward 12 (Vashi)",
    upvotes: 9,
    confirmations: 4,
    imageUrl: "https://images.unsplash.com/photo-1509024644558-2f56ce76c490?auto=format&fit=crop&w=600&q=80",
    createdAt: "2026-06-27T02:30:00Z",
    updatedAt: "2026-06-27T02:30:00Z",
    userHasUpvoted: false,
    userHasConfirmed: false,
    timeline: [
      { status: "submitted", date: "27 June 2026", description: "Issue reported. Undergoing initial community validation.", active: true },
      { status: "verified", date: "Pending", description: "Needs 5 upvotes to verify.", active: false },
      { status: "assigned", date: "Pending", description: "Awaiting ward electrical engineer.", active: false },
      { status: "in_progress", date: "Pending", description: "Scheduled bulb replacement.", active: false },
      { status: "resolved", date: "Pending", description: "Awaiting lighting fix.", active: false }
    ]
  },
  {
    id: "iss-6",
    trackingId: "FL-48210",
    title: "Severe plastics and garbage dump blocking Ranganathan Street entrance",
    category: "garbage",
    severity: "high",
    suggestedDepartment: "Solid Waste Management (SWM)",
    description: "Huge piles of commercial packaging materials, plastic boxes, and organic waste are completely blocking the pedestrian entrance pathway. Creates massive foul smell and blocks shoppers.",
    status: "in_progress",
    landmark: "Near T-Nagar Ranganathan Street Entrance",
    city: "Chennai",
    ward: "Ward 117 (T-Nagar)",
    upvotes: 35,
    confirmations: 20,
    imageUrl: "https://images.unsplash.com/photo-1530587191325-3db32d826c18?auto=format&fit=crop&w=600&q=80",
    createdAt: "2026-06-25T11:00:00Z",
    updatedAt: "2026-06-26T15:00:00Z",
    userHasUpvoted: false,
    userHasConfirmed: false,
    timeline: [
      { status: "submitted", date: "25 June 2026", description: "Issue successfully reported by citizen.", active: true },
      { status: "verified", date: "25 June 2026", description: "Verified by 20+ local shop owners.", active: true },
      { status: "assigned", date: "26 June 2026", description: "Assigned to SWM T-Nagar division team.", active: true },
      { status: "in_progress", date: "26 June 2026", description: "Waste clearing truck and sweeps dispatched.", active: true },
      { status: "resolved", date: "Pending", description: "Awaiting final garbage collection and sanitizing.", active: false }
    ]
  },
  {
    id: "iss-7",
    trackingId: "FL-12903",
    title: "Broken streetlights along Beach Road near Lighthouse",
    category: "streetlights",
    severity: "medium",
    suggestedDepartment: "Public Electrical & Lighting Department",
    description: "Two major high-mast streetlights are flickering and mostly non-functional. It leaves a long stretch of the walking promenade in dark, raising safety concerns.",
    status: "submitted",
    landmark: "Beside Marina Beach Light House Road, Mylapore",
    city: "Chennai",
    ward: "Ward 124 (Mylapore)",
    upvotes: 14,
    confirmations: 8,
    imageUrl: "https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=600&q=80",
    createdAt: "2026-06-26T18:30:00Z",
    updatedAt: "2026-06-26T18:30:00Z",
    userHasUpvoted: false,
    userHasConfirmed: false,
    timeline: [
      { status: "submitted", date: "26 June 2026", description: "Issue successfully reported. Initial verification pending.", active: true },
      { status: "verified", date: "Pending", description: "Awaiting local citizen validation.", active: false },
      { status: "assigned", date: "Pending", description: "Awaiting municipal electrical engineer routing.", active: false },
      { status: "in_progress", date: "Pending", description: "Scheduled repair list.", active: false },
      { status: "resolved", date: "Pending", description: "Awaiting replacement.", active: false }
    ]
  },
  {
    id: "iss-8",
    trackingId: "FL-77291",
    title: "Completely cracked pavement tiles and open pit near Adyar Flyover",
    category: "footpath",
    severity: "low",
    suggestedDepartment: "Ward Urban Infra Department",
    description: "A wide section of the walking pathway pavement has broken tiles. There is also an open utility chamber without any cover or warning board, posing a risk of foot injury.",
    status: "resolved",
    landmark: "Opposite Adyar Flyover, LB Road",
    city: "Chennai",
    ward: "Ward 171 (Adyar)",
    upvotes: 8,
    confirmations: 3,
    imageUrl: "https://images.unsplash.com/photo-1594818379496-da1e345b0cd5?auto=format&fit=crop&w=600&q=80",
    createdAt: "2026-06-23T09:00:00Z",
    updatedAt: "2026-06-25T14:30:00Z",
    userHasUpvoted: false,
    userHasConfirmed: false,
    timeline: [
      { status: "submitted", date: "23 June 2026", description: "Issue successfully reported.", active: true },
      { status: "verified", date: "23 June 2026", description: "Verified by community validation.", active: true },
      { status: "assigned", date: "24 June 2026", description: "Assigned to Adyar Ward Infrastructure Cell.", active: true },
      { status: "in_progress", date: "24 June 2026", description: "New paving tiles and utility lid ordered and delivered.", active: true },
      { status: "resolved", date: "25 June 2026", description: "Tiles replaced and utility pit securely covered.", active: true }
    ]
  },
  {
    id: "iss-9",
    trackingId: "FL-51092",
    title: "Large potholes causing traffic choke at Velachery Bypass Road",
    category: "potholes",
    severity: "high",
    suggestedDepartment: "Greater Chennai Corporation (GCC) Road Works",
    description: "Multiple severe craters have opened up on the Velachery Bypass Road just after the flyover. This is causing sudden braking and massive peak-hour traffic pileups.",
    status: "assigned",
    landmark: "Velachery Bypass Road, near Phoenix Marketcity",
    city: "Chennai",
    ward: "Ward 178 (Velachery)",
    upvotes: 48,
    confirmations: 30,
    imageUrl: "https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&w=600&q=80",
    createdAt: "2026-06-25T14:20:00Z",
    updatedAt: "2026-06-26T09:00:00Z",
    userHasUpvoted: false,
    userHasConfirmed: false,
    timeline: [
      { status: "submitted", date: "25 June 2026", description: "Citizen reported multiple deep road craters.", active: true },
      { status: "verified", date: "25 June 2026", description: "Verified by 30+ motorist votes.", active: true },
      { status: "assigned", date: "26 June 2026", description: "Assigned to GCC Assistant Engineer (Roads).", active: true },
      { status: "in_progress", date: "Pending", description: "Scheduling tarmac filling crew.", active: false },
      { status: "resolved", date: "Pending", description: "Awaiting repair completion.", active: false }
    ]
  },
  {
    id: "iss-10",
    trackingId: "FL-63110",
    title: "Drinking water pipe leak flooding residential street in Mylapore",
    category: "water_leakage",
    severity: "medium",
    suggestedDepartment: "Chennai Metropolitan Water Supply and Sewerage Board (CMWSSB)",
    description: "Main Metrowater supply pipeline has a massive leak near the temple corner, flooding the street with clean drinking water during morning supply hours.",
    status: "in_progress",
    landmark: "Near Kapaleeshwarar Temple West Tank Street",
    city: "Chennai",
    ward: "Ward 124 (Mylapore)",
    upvotes: 22,
    confirmations: 12,
    imageUrl: "https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?auto=format&fit=crop&w=600&q=80",
    createdAt: "2026-06-26T07:15:00Z",
    updatedAt: "2026-06-27T10:30:00Z",
    userHasUpvoted: false,
    userHasConfirmed: false,
    timeline: [
      { status: "submitted", date: "26 June 2026", description: "Leakage reported.", active: true },
      { status: "verified", date: "26 June 2026", description: "Verified by nearby residents.", active: true },
      { status: "assigned", date: "27 June 2026", description: "Assigned to CMWSSB Area VIII Maintenance.", active: true },
      { status: "in_progress", date: "27 June 2026", description: "Excavation crew at the spot to locate the pipe joint fissure.", active: true },
      { status: "resolved", date: "Pending", description: "Pending patch completion.", active: false }
    ]
  },
  {
    id: "iss-11",
    trackingId: "FL-22184",
    title: "Open drainage canal overflowing on Nungambakkam High Road",
    category: "drainage",
    severity: "high",
    suggestedDepartment: "GCC Storm Water Drain (SWD) Department",
    description: "The storm water drain connection near the high road intersection is completely choked with plastic waste, causing sewage-like greywater to spill onto the main road pedestrian walkway.",
    status: "submitted",
    landmark: "Near Nungambakkam High Road, outside SBI Bank",
    city: "Chennai",
    ward: "Ward 110 (Nungambakkam)",
    upvotes: 31,
    confirmations: 19,
    imageUrl: "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=600&q=80",
    createdAt: "2026-06-27T11:00:00Z",
    updatedAt: "2026-06-27T11:00:00Z",
    userHasUpvoted: false,
    userHasConfirmed: false,
    timeline: [
      { status: "submitted", date: "27 June 2026", description: "Overflow reported by commuter.", active: true },
      { status: "verified", date: "Pending", description: "Needs local community confirmation to assign.", active: false },
      { status: "assigned", date: "Pending", description: "Awaiting sanitation department routing.", active: false },
      { status: "in_progress", date: "Pending", description: "Desilting machine assignment pending.", active: false },
      { status: "resolved", date: "Pending", description: "Awaiting clearance.", active: false }
    ]
  }
];
