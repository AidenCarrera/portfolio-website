"use client";

import { useState } from "react";
import { motion } from "motion/react";
import CategoryFilter from "@/components/common/CategoryFilter";
import ProjectGrid from "@/components/projects/ProjectGrid";
import {
  ALL_CATEGORIES,
  filterAndSortProjects,
  getProjectCategories,
  type SortOption,
} from "@/lib/projectFilters";
import type { Project } from "@/lib/projects";

const SORT_OPTIONS: SortOption[] = ["featured", "newest", "name"];

interface ProjectBrowserProps {
  projects: Project[];
  defaultSort: SortOption;
}

/** The project grid, with its topic filter and sort control. */
export default function ProjectBrowser({
  projects,
  defaultSort,
}: ProjectBrowserProps) {
  const [category, setCategory] = useState(ALL_CATEGORIES);
  const [sortBy, setSortBy] = useState(defaultSort);

  if (projects.length === 0) {
    return (
      <div className="panel rounded-2xl p-12 text-center">
        <p className="text-slate-400">No projects found.</p>
      </div>
    );
  }

  const visibleProjects = filterAndSortProjects(projects, category, sortBy);

  return (
    <>
      <CategoryFilter
        categories={getProjectCategories(projects)}
        selected={category}
        onSelect={setCategory}
        label="Filter projects by topic"
      />

      <div className="mt-8 mb-8 flex flex-col-reverse gap-4 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="eyebrow text-muted" role="status">
          Showing{" "}
          <span className="text-slate-300">{visibleProjects.length}</span> of{" "}
          {projects.length}
        </p>

        <div className="flex items-center gap-3">
          <span id="sort-label" className="eyebrow text-muted">
            Sort
          </span>
          <div
            role="group"
            aria-labelledby="sort-label"
            className="flex items-center rounded-full border border-line bg-white/2 p-1"
          >
            {SORT_OPTIONS.map((option) => {
              const isSelected = sortBy === option;

              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => setSortBy(option)}
                  aria-pressed={isSelected}
                  className={`relative isolate rounded-full px-3.5 py-1.5 text-xs font-medium capitalize transition-colors duration-200 ${
                    isSelected
                      ? "text-white"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="projects-sort"
                      aria-hidden="true"
                      className="absolute inset-0 -z-10 rounded-full border border-line-strong bg-white/8"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 36,
                      }}
                    />
                  )}
                  {option}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <ProjectGrid projects={visibleProjects} />
    </>
  );
}
