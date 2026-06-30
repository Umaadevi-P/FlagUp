import React from "react";
import { MapPin } from "lucide-react";
import logoImg from "../assets/logo.png";

interface HeaderProps {
  selectedCity: string;
  onCityChange: (city: string) => void;
}

export default function Header({ selectedCity, onCityChange }: HeaderProps) {
  const cities = ["All Cities", "Bengaluru", "New Delhi", "Mumbai", "Hyderabad", "Chennai"];

  return (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-100 px-4 py-3 shadow-xs">
      <div className="max-w-md mx-auto flex items-center justify-between">
        
        {/* Brand Logo and Title */}
        <div className="flex items-center space-x-2">
          <div className="h-10 w-10 rounded-xl overflow-hidden border border-slate-100 shadow-md shadow-primary/10 bg-white">
            <img src={logoImg} alt="FlagUp Logo" className="h-full w-full object-cover" />
          </div>
          <div>
            <div className="flex items-center">
              <span className="brand-font text-2.5xl font-extrabold text-slate-800 leading-none">
                Flag<span className="text-primary">Up</span>
              </span>
            </div>
            <p className="text-[10px] text-slate-400 font-medium tracking-wide">CITIZEN FIRST • INDIA</p>
          </div>
        </div>

        {/* City Filter Dropdown */}
        <div className="flex items-center bg-slate-50 border border-slate-100 rounded-xl px-2.5 py-1.5 hover:bg-slate-100 transition-colors cursor-pointer">
          <MapPin className="h-4 w-4 text-primary mr-1" />
          <select
            id="city-selector"
            value={selectedCity}
            onChange={(e) => onCityChange(e.target.value)}
            className="text-xs font-semibold text-slate-700 bg-transparent border-none outline-none focus:ring-0 cursor-pointer py-0 pr-6 pl-0"
          >
            {cities.map((city) => (
              <option key={city} value={city} className="text-slate-800">
                {city}
              </option>
            ))}
          </select>
        </div>

      </div>
    </header>
  );
}
