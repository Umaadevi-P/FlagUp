import React, { useState } from "react";
import { Phone, Search, ExternalLink, ShieldAlert, CheckCircle } from "lucide-react";

interface HelplineItem {
  id: string;
  name: string;
  number: string;
  department: string;
  type: string;
  description: string;
}

export default function Helpline() {
  const [search, setSearch] = useState("");
  const helplines: HelplineItem[] = [
    {
      id: "hl-1",
      name: "Swachh Bharat Helpline",
      number: "1969",
      department: "Solid Waste & Sanitation",
      type: "National Helpline",
      description: "Direct municipal helpline for waste collection and public cleanliness complaints across urban centers."
    },
    {
      id: "hl-2",
      name: "National Consumer Helpline",
      number: "1915",
      department: "Public Grievances",
      type: "National Service",
      description: "Universal helpline for public utility delivery complaints and consumer grievances."
    },
    {
      id: "hl-3",
      name: "Water Supply and Leakage (BWSSB)",
      number: "1916",
      department: "Water & Sewerage Board",
      type: "Regional Utility",
      description: "State-specific reporting line for burst pipelines, water contamination, or localized sewer overflows."
    },
    {
      id: "hl-4",
      name: "Sewer and Drainage Clearance",
      number: "080-22238888",
      department: "Sanitation Division",
      type: "Municipal Corporation",
      description: "Emergency vacuum trucks and sewage suction machine dispatch requests."
    },
    {
      id: "hl-5",
      name: "PWD Road Repair Desk",
      number: "1800-425-1610",
      department: "Public Works Department",
      type: "State Infrastructure",
      description: "For reporting massive craters, cave-ins, and dangerous broken bridge dividers."
    },
    {
      id: "hl-6",
      name: "Public Power and Lighting Desk",
      number: "1912",
      department: "Electricity Supply Corporation",
      type: "Energy Board",
      description: "Report localized blackout intersections, hanging live high-tension wires, or dead streetlights."
    }
  ];

  const filtered = helplines.filter(hl =>
    hl.name.toLowerCase().includes(search.toLowerCase()) ||
    hl.department.toLowerCase().includes(search.toLowerCase()) ||
    hl.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5 pb-24 max-w-md mx-auto">
      
      {/* Title block */}
      <div className="space-y-1">
        <h2 className="text-sm font-extrabold text-slate-800 tracking-tight">Municipal Helpline Directory</h2>
        <p className="text-[10px] text-slate-400 font-medium tracking-wide">
          Direct connection to urban local bodies and utility dispatch boards
        </p>
      </div>

      {/* Directory Search */}
      <div className="relative">
        <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
        <input
          id="helpline-search-input"
          type="text"
          placeholder="Search water, roads, electricity, waste..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full text-xs font-medium text-slate-700 bg-white border border-slate-200/60 rounded-xl pl-9 pr-4 py-2.5 focus:ring-1 focus:ring-primary focus:outline-none"
        />
      </div>

      {/* Grid of contact cards */}
      <div className="space-y-3">
        {filtered.length > 0 ? (
          filtered.map((hl) => (
            <div
              key={hl.id}
              className="bg-white border border-slate-100 p-4 rounded-2xl shadow-xs hover:border-emerald-500/30 transition-all flex justify-between items-start space-x-3"
            >
              <div className="space-y-1.5 flex-1 min-w-0">
                <div className="flex items-center space-x-1.5">
                  <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                    {hl.type}
                  </span>
                  <span className="text-[9px] text-slate-400 font-medium">
                    {hl.department}
                  </span>
                </div>
                <h4 className="text-xs font-bold text-slate-800 truncate">
                  {hl.name}
                </h4>
                <p className="text-[10.5px] text-slate-400 leading-normal font-light">
                  {hl.description}
                </p>
              </div>

              {/* Call button CTA */}
              <a
                id={`call-${hl.id}`}
                href={`tel:${hl.number}`}
                className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 h-9 px-3.5 rounded-xl text-xs font-bold flex items-center space-x-1 shrink-0 border border-emerald-100 transition-colors"
              >
                <Phone className="h-3 w-3" />
                <span>{hl.number}</span>
              </a>
            </div>
          ))
        ) : (
          <div className="text-center p-8 bg-white border border-slate-100 rounded-2xl text-xs text-slate-400 font-light">
            No matching helplines found in directory.
          </div>
        )}
      </div>

      {/* Clean grievance guidelines container */}
      <div className="bg-slate-900 text-white rounded-2xl p-4 space-y-3">
        <div className="flex items-center space-x-2 text-emerald-400">
          <ShieldAlert className="h-4.5 w-4.5" />
          <h4 className="text-xs font-bold">Formal Escalation Procedure</h4>
        </div>
        <p className="text-[10.5px] text-slate-300 font-light leading-relaxed">
          If municipal issues remain unresolved past the SLA threshold indicated in your Track Issues logs, citizens may directly escalate their tracking IDs with the regional Ward Councilor or Grievance Commissioner using the contact desk details above.
        </p>
      </div>

    </div>
  );
}
