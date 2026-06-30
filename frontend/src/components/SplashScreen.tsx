import React, { useState, useEffect } from "react";
import logoImg from "../assets/logo.png";

interface SplashScreenProps {
  onComplete: () => void;
}

export default function SplashScreen({ onComplete }: SplashScreenProps) {
  const fullText = "FlagUp";
  const [typedText, setTypedText] = useState("");

  // Typing effect
  useEffect(() => {
    document.body.style.overflow = "hidden";
    let index = 0;
    const interval = setInterval(() => {
      setTypedText((prev) => prev + fullText.charAt(index));
      index++;
      if (index >= fullText.length) {
        clearInterval(interval);
      }
    }, 150);

    return () => {
      clearInterval(interval);
      document.body.style.overflow = "";
    };
  }, []);

  // Completion delay transition
  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete();
    }, 3200);

    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-900 overflow-hidden select-none">
      
      {/* Wave SVG / flowing gradient wave / liquid motion effect */}
      <div className="absolute inset-0 opacity-40 mix-blend-screen pointer-events-none">
        <div className="absolute top-[-20%] left-[-20%] w-[140%] h-[140%] bg-gradient-to-tr from-emerald-600 via-teal-900 to-cyan-800 rounded-[38%] animate-spin-slow" />
        <div className="absolute top-[-10%] left-[-10%] w-[120%] h-[120%] bg-gradient-to-bl from-cyan-600 via-emerald-950 to-slate-900 rounded-[42%] animate-spin-slow-reverse" />
      </div>

      {/* Decorative gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-slate-900/60 to-slate-950 pointer-events-none" />

      {/* Main Logo & Title with typing and entering effects */}
      <div className="relative z-10 flex flex-col items-center space-y-6 text-center px-4">
        
        {/* Shield Icon Container with scale in */}
        <div className="h-20 w-20 rounded-2xl bg-white border border-slate-800 flex items-center justify-center text-white shadow-2xl shadow-emerald-500/10 overflow-hidden animate-zoom-in p-1">
          <img src={logoImg} alt="FlagUp Logo" className="h-full w-full object-cover rounded-xl" />
        </div>

        {/* Text Area */}
        <div className="space-y-2">
          <h1 className="text-4xl font-extrabold tracking-tight brand-font text-white drop-shadow-sm">
            {typedText}
            <span className="inline-block w-1.5 h-8 ml-1 bg-emerald-400 animate-pulse-fast" />
          </h1>
          <p className="text-xs text-slate-300 font-mono tracking-widest uppercase opacity-80 animate-fade-in-delayed">
            Citizen-First Civic Action
          </p>
        </div>

        {/* Dynamic Subtle Loading Indicator bar */}
        <div className="w-32 h-1 bg-slate-800 rounded-full overflow-hidden mt-6">
          <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full animate-loading-bar" />
        </div>

      </div>

    </div>
  );
}
