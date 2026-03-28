"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { navigation } from "@/lib/navigation";

const accentColorMap: Record<string, string> = {
  "accent-rlhf": "text-accent-rlhf",
  "accent-rl": "text-accent-rl",
  "accent-lora": "text-accent-lora",
  "accent-attention": "text-accent-attention",
};

const accentBorderMap: Record<string, string> = {
  "accent-rlhf": "border-accent-rlhf",
  "accent-rl": "border-accent-rl",
  "accent-lora": "border-accent-lora",
  "accent-attention": "border-accent-attention",
};

export default function Sidebar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Mobile hamburger button */}
      <button
        className="fixed top-4 left-4 z-50 rounded-lg bg-surface p-2 md:hidden"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Toggle navigation"
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {isOpen ? (
            <>
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </>
          ) : (
            <>
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </>
          )}
        </svg>
      </button>

      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 z-40 h-full w-60 shrink-0 overflow-y-auto border-r border-white/10 bg-surface transition-transform duration-200 md:static md:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="p-6">
          <Link
            href="/"
            className="block text-lg font-bold text-text-primary"
            onClick={() => setIsOpen(false)}
          >
            ML Visualized
          </Link>
          <p className="mt-1 text-xs text-text-secondary">
            Guided ML simulations. Use the homepage if you want a recommended starting path.
          </p>
        </div>

        <nav className="px-3 pb-6">
          {navigation.map((group) => (
            <div key={group.title} className="mb-6">
              <h3
                className={`mb-2 px-3 text-xs font-semibold uppercase tracking-wider ${
                  accentColorMap[group.accent] || "text-text-secondary"
                }`}
              >
                {group.title}
              </h3>
              <p className="mb-2 px-3 text-xs leading-5 text-text-secondary">
                {group.description}
              </p>
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const isActive = pathname === item.href;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => setIsOpen(false)}
                        className={`block rounded-lg px-3 py-2 text-sm transition-colors ${
                          isActive
                            ? `border-l-2 ${
                                accentBorderMap[group.accent] ||
                                "border-white"
                              } bg-white/5 font-medium text-text-primary`
                            : "text-text-secondary hover:bg-white/5 hover:text-text-primary"
                        }`}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </aside>
    </>
  );
}
