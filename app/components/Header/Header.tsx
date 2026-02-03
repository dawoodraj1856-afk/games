"use client";
import React from "react";

export default function Header() {
  return (
    <nav className=" bg-gradient-to-r from-purple-700 via-pink-600 to-red-500 text-white p-4 flex items-center shadow-lg">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-yellow-400 rounded-full flex items-center justify-center font-bold text-lg animate-bounce">
          ⛰️
        </div>
        <span className="text-2xl font-bold">Climb Tower</span>
      </div>
    </nav>
  );
}
