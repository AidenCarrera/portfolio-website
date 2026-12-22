import { AnimatePresence, motion } from "motion/react";
import ProjectCard from "@/components/projects/ProjectCard";
import type { Project } from "@/lib/projects";
import { EASE_OUT_EXPO } from "@/lib/styles";

/**
 * Filtering and sorting reflow the grid in place: cards that stay slide to
 * their new cell, leavers fade out, arrivals fade in. `popLayout` takes the
 * leavers out of flow at once so the rest do not wait on them.
 */
export default function ProjectGrid({ projects }: { projects: Project[] }) {
  return (
    <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      <AnimatePresence mode="popLayout" initial={false}>
        {projects.map((project) => (
          <motion.li
            key={project.slug}
            layout
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
          >
            <ProjectCard project={project} />
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}
