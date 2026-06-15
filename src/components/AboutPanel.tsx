/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { MapPin, BookOpen, GraduationCap, ArrowUpRight, Code, Trophy, ShieldAlert, Cpu } from 'lucide-react';

export const AboutPanel: React.FC = () => {
  return (
    <div id="about-panel" className="font-sans text-gray-900 max-w-5xl mx-auto py-8 px-4 sm:px-6">
      
      {/* Intro Header Card with ambient backgrounds */}
      <div className="relative overflow-hidden bg-gradient-to-br from-gray-950 to-gray-800 rounded-3xl p-8 sm:p-12 text-white shadow-xl mb-12">
        <div className="absolute inset-x-0 bottom-0 top-0 opacity-10 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:16px_16px]" />
        
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="max-w-xl">
            <div className="flex items-center gap-2 text-emerald-400 font-mono text-xs font-semibold uppercase tracking-wider mb-3">
              <GraduationCap size={16} />
              <span>Full-Stack Student of Engineering</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight font-sans">
              Keith Kazungu
            </h2>
            <p className="mt-3 text-sm sm:text-base text-gray-300 leading-relaxed">
              I am a web systems craftsperson and student developer, dedicated to creating clean interfaces and high-performance backend pipelines. Currently building responsive architectures and exploring real-time collaborative protocols.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-4 text-xs text-gray-400">
              <div className="flex items-center gap-1.5 px-3 py-1 bg-white/5 border border-white/10 rounded-full">
                <MapPin size={12} className="text-emerald-400" />
                <span>Nairobi, Kenya</span>
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1 bg-white/5 border border-white/10 rounded-full">
                <GraduationCap size={12} className="text-emerald-400" />
                <span>Starehe Technical Training Institute</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 min-w-[200px] w-full md:w-auto">
            <div className="bg-white/5 border border-white/10 p-4 rounded-2xl">
              <p className="text-[10px] font-mono uppercase text-gray-400 tracking-wider">Institution Focus</p>
              <p className="text-sm font-bold text-emerald-400 mt-1">Starehe Tech</p>
              <p className="text-xs text-gray-300 mt-0.5">Honing craft in digital solutions</p>
            </div>
            <div className="bg-white/5 border border-white/10 p-4 rounded-2xl">
              <p className="text-[10px] font-mono uppercase text-gray-400 tracking-wider">Primary Stack</p>
              <p className="text-sm font-bold text-white mt-1">MERN & Firestore</p>
              <p className="text-xs text-gray-300 mt-0.5">Real-time collaboration focused</p>
            </div>
          </div>
        </div>
      </div>

      {/* Core Paradigm / Philosophy */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <div className="bg-[#fcfdfd] border border-gray-100 rounded-2xl p-6 shadow-xs">
          <div className="text-emerald-600 bg-emerald-50 h-10 w-10 flex items-center justify-center rounded-xl mb-4">
            <BookOpen size={20} />
          </div>
          <h3 className="text-base font-bold text-gray-900">Education Context</h3>
          <p className="text-xs text-gray-600 mt-2 leading-relaxed">
            Studying hands-on software development at **Starehe Technical Training Institute**, specializing in client frameworks, database schema construction, and robust network endpoints.
          </p>
        </div>
        
        <div className="bg-[#fcfdfd] border border-gray-100 rounded-2xl p-6 shadow-xs">
          <div className="text-orange-600 bg-orange-50 h-10 w-10 flex items-center justify-center rounded-xl mb-4">
            <ShieldAlert size={20} />
          </div>
          <h3 className="text-base font-bold text-gray-900">Struggle-Led Learning</h3>
          <p className="text-xs text-gray-600 mt-2 leading-relaxed">
            I believe true technical comfort is forged through failure. Every layout breakdown, infinite render, or server crash has taught me the core mechanics of the engine itself.
          </p>
        </div>

        <div className="bg-[#fcfdfd] border border-gray-100 rounded-2xl p-6 shadow-xs">
          <div className="text-gray-900 bg-gray-50 h-10 w-10 flex items-center justify-center rounded-xl mb-4">
            <Cpu size={20} />
          </div>
          <h3 className="text-base font-bold text-gray-900">Scalability Focus</h3>
          <p className="text-xs text-gray-600 mt-2 leading-relaxed">
            Moving beyond passive reading. Designing data schemas that handle collaborative updates atomically, preventing race states, and securing boundaries via strict server validation.
          </p>
        </div>
      </div>

      {/* The Struggles & Resolutions Timeline */}
      <h3 className="text-xl font-bold text-gray-900 mb-8 border-b border-gray-100 pb-3">
        Mastery Roadmap & Struggle Logs
      </h3>

      <div className="relative border-l border-emerald-100 pl-6 space-y-12 ml-4">
        
        {/* Timeline Item 1 */}
        <div className="relative">
          <div className="absolute -left-[31px] top-1 bg-emerald-500 text-white rounded-full h-4 w-4 border-2 border-white ring-4 ring-emerald-50" />
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-3">
            <span className="text-xs font-mono font-bold bg-emerald-50 text-emerald-700 border border-emerald-100 px-2.5 py-1 rounded-md">
              STAGE 01: Layouts & Fluid boxes
            </span>
            <span className="text-xs text-gray-500 font-medium">Early days at Starehe Tech</span>
          </div>
          
          <h4 className="text-lg font-bold text-gray-900">HTML & CSS Integrity</h4>
          
          <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-red-50/50 border border-red-100 p-4 rounded-xl">
              <div className="flex items-center gap-2 text-red-700 font-semibold text-xs mb-1">
                <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
                The Struggles
              </div>
              <p className="text-xs text-red-900 leading-relaxed">
                Tangled floats, unaligned text wrappers, broken layouts on mobile, manually sizing boxes using dynamic percentages, and global style leakage across independent selectors.
              </p>
            </div>
            <div className="bg-emerald-50/50 border border-emerald-100 p-4 rounded-xl">
              <div className="flex items-center gap-2 text-emerald-700 font-semibold text-xs mb-1">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                The Resolutions
              </div>
              <p className="text-xs text-emerald-950 leading-relaxed">
                Sketching layout grids on coordinate papers first, mastering Flexbox containers, and adopting Tailwind CSS class utilities to construct atomic responsive pages.
              </p>
            </div>
          </div>
        </div>

        {/* Timeline Item 2 */}
        <div className="relative">
          <div className="absolute -left-[31px] top-1 bg-emerald-500 text-white rounded-full h-4 w-4 border-2 border-white ring-4 ring-emerald-50" />
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-3">
            <span className="text-xs font-mono font-bold bg-emerald-50 text-emerald-700 border border-emerald-100 px-2.5 py-1 rounded-md">
              STAGE 02: Dynamic States & Modules
            </span>
            <span className="text-xs text-gray-500 font-medium">Asynchronous programming</span>
          </div>
          
          <h4 className="text-lg font-bold text-gray-900">JavaScript & React Synchronization</h4>
          
          <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-red-50/50 border border-red-100 p-4 rounded-xl">
              <div className="flex items-center gap-2 text-red-700 font-semibold text-xs mb-1">
                <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
                The Struggles
              </div>
              <p className="text-xs text-red-900 leading-relaxed">
                Looping render cycles in hooks, stale variables captured inside closure states, race conditions in API triggers, and unmapped TypeScript objects crashing at runtime.
              </p>
            </div>
            <div className="bg-emerald-50/50 border border-emerald-100 p-4 rounded-xl">
              <div className="flex items-center gap-2 text-emerald-700 font-semibold text-xs mb-1">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                The Resolutions
              </div>
              <p className="text-xs text-emerald-950 leading-relaxed">
                Visualizing the single-threaded event loop, committing to cleanup methods, strictly validating useEffect dependencies, and forcing complete type declarations.
              </p>
            </div>
          </div>
        </div>

        {/* Timeline Item 3 */}
        <div className="relative">
          <div className="absolute -left-[31px] top-1 bg-emerald-500 text-white rounded-full h-4 w-4 border-2 border-white ring-4 ring-emerald-50" />
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-3">
            <span className="text-xs font-mono font-bold bg-emerald-50 text-emerald-700 border border-emerald-100 px-2.5 py-1 rounded-md">
              STAGE 03: Scalable Pipelines & Databases
            </span>
            <span className="text-xs text-gray-500 font-medium">Enterprise full-stack</span>
          </div>
          
          <h4 className="text-lg font-bold text-gray-900">Node.js Express, MongoDB & Live WebSockets</h4>
          
          <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-red-50/50 border border-red-100 p-4 rounded-xl">
              <div className="flex items-center gap-2 text-red-700 font-semibold text-xs mb-1">
                <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
                The Struggles
              </div>
              <p className="text-xs text-red-900 leading-relaxed">
                Server crashes due to unhandled API rejections, leaky MongoDB connection pools, dynamic data-scraping vulnerabilities, and latency in polling update logs.
              </p>
            </div>
            <div className="bg-emerald-50/50 border border-emerald-100 p-4 rounded-xl">
              <div className="flex items-center gap-2 text-emerald-700 font-semibold text-xs mb-1">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                The Resolutions
              </div>
              <p className="text-xs text-emerald-950 leading-relaxed">
                Deploying Express error-handler gates, lazy initializing databases to prevent socket starvation, and using Firestore real-time websockets (`onSnapshot`) to scale.
              </p>
            </div>
          </div>
        </div>

      </div>

      {/* Starehe Technical Training Institute Callout */}
      <div className="mt-16 bg-emerald-50 border border-emerald-100 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div>
          <h4 className="text-base font-bold text-emerald-950">Active Digital Solution Sandbox</h4>
          <p className="text-xs text-emerald-800 mt-1.5 max-w-xl">
            This workspace acts as my active portfolio, deployed using Vite and Node.js. Test the real-time Markdown Co-Edit page across multiple browser sessions/tabs to explore how the synchronizations match instantly!
          </p>
        </div>
        <div className="flex gap-2">
          <div className="bg-emerald-600 px-4 py-2.5 rounded-xl text-xs font-bold text-white shadow-xs">
            Refining Skills @ Starehe Tech
          </div>
        </div>
      </div>

    </div>
  );
};
export default AboutPanel;
