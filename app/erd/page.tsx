"use client";

import Link from "next/link";
import Navbar from "@/components/Navbar";
import { ArrowLeft, Database, Key, ShieldCheck, Cpu, Layers } from "lucide-react";

export default function ERDPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 space-y-8">
        
        {/* Header */}
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-sky-400 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Feed
          </Link>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-black text-slate-100">Database Entity-Relationship (ER) Diagram</h1>
              <p className="text-xs text-slate-400">Prisma ORM & PostgreSQL Relational Data Architecture</p>
            </div>
          </div>

          {/* Visual ERD Diagram Card */}
          <div className="p-6 bg-slate-950 border border-slate-800 rounded-xl overflow-x-auto">
            <div className="text-xs font-mono text-slate-300 min-w-[600px] space-y-4">
              
              <div className="grid grid-cols-4 gap-4 text-center font-bold pb-2 border-b border-slate-800 text-sky-400">
                <div>[USER]</div>
                <div>[POST]</div>
                <div>[VOTE]</div>
                <div>[COMMENT]</div>
              </div>

              {/* Diagram ASCII / Structural Representation */}
              <div className="grid grid-cols-4 gap-4 text-[11px] font-mono leading-relaxed">
                {/* User Table */}
                <div className="p-3 bg-slate-900/80 border border-slate-800 rounded-lg space-y-1">
                  <div className="font-bold text-sky-400 flex items-center gap-1">
                    <Key className="w-3 h-3 text-amber-400" /> id (PK)
                  </div>
                  <div>username (UK)</div>
                  <div>email (UK)</div>
                  <div>passwordHash</div>
                  <div className="text-slate-500 text-[10px]">createdAt</div>
                  <div className="text-slate-500 text-[10px]">updatedAt</div>
                </div>

                {/* Post Table */}
                <div className="p-3 bg-slate-900/80 border border-slate-800 rounded-lg space-y-1">
                  <div className="font-bold text-sky-400 flex items-center gap-1">
                    <Key className="w-3 h-3 text-amber-400" /> id (PK)
                  </div>
                  <div>title</div>
                  <div>content</div>
                  <div className="text-indigo-400 font-semibold">authorId (FK)</div>
                  <div className="text-amber-400">isDeleted (Soft)</div>
                  <div className="text-slate-500 text-[10px]">deletedAt</div>
                  <div className="text-slate-500 text-[10px]">createdAt</div>
                </div>

                {/* Vote Table */}
                <div className="p-3 bg-slate-900/80 border border-slate-800 rounded-lg space-y-1">
                  <div className="font-bold text-sky-400 flex items-center gap-1">
                    <Key className="w-3 h-3 text-amber-400" /> id (PK)
                  </div>
                  <div className="text-indigo-400 font-semibold">userId (FK)</div>
                  <div className="text-indigo-400 font-semibold">postId (FK)</div>
                  <div className="text-emerald-400 font-bold">type (UP/DOWN)</div>
                  <div className="text-amber-400 text-[10px] font-bold">@@unique([userId, postId])</div>
                </div>

                {/* Comment Table */}
                <div className="p-3 bg-slate-900/80 border border-slate-800 rounded-lg space-y-1">
                  <div className="font-bold text-sky-400 flex items-center gap-1">
                    <Key className="w-3 h-3 text-amber-400" /> id (PK)
                  </div>
                  <div>content</div>
                  <div className="text-indigo-400 font-semibold">authorId (FK)</div>
                  <div className="text-indigo-400 font-semibold">postId (FK)</div>
                  <div className="text-slate-500 text-[10px]">isDeleted</div>
                  <div className="text-slate-500 text-[10px]">createdAt</div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800 text-[11px] text-slate-400 space-y-1">
                <div><strong>Relationships:</strong></div>
                <div>• <code className="text-sky-400">USER 1:N POST</code> (One user creates many posts)</div>
                <div>• <code className="text-sky-400">USER 1:N VOTE</code> (One user casts many votes)</div>
                <div>• <code className="text-sky-400">POST 1:N VOTE</code> (One post receives many votes)</div>
                <div>• <code className="text-sky-400">POST 1:N COMMENT</code> (One post contains many comments)</div>
              </div>

            </div>
          </div>

          {/* Database Design Constraints Explanation */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            <div className="p-4 bg-slate-950/60 border border-slate-800 rounded-xl space-y-2">
              <h3 className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                1-Vote-Per-Post DB Enforcement
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Enforced using Prisma's compound unique constraint <code className="text-amber-400 font-mono">@@unique([userId, postId])</code>. This guarantees at the database engine level that no user can cast duplicate votes on the same post.
              </p>
            </div>

            <div className="p-4 bg-slate-950/60 border border-slate-800 rounded-xl space-y-2">
              <h3 className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-sky-400" />
                Soft Delete Architecture
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Posts record <code className="text-sky-400 font-mono">isDeleted: true</code> and timestamp <code className="text-sky-400 font-mono">deletedAt</code> without removing database rows. Foreign keys with <code className="text-slate-300 font-mono">onDelete: Cascade</code> preserve comments intact.
              </p>
            </div>

          </div>

        </div>

      </main>
    </div>
  );
}
