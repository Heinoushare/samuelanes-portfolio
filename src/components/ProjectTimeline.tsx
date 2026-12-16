import Link from "next/link";
import {
  projectTimelineFor,
  type ProjectTimelineBranch,
  type ProjectTimelineNode,
} from "@/content/timeline";

/**
 * The detailed timeline for a single project, shown on that project's page in
 * place of the whole tree.
 *
 * Each branch is one chain read left to right. Two kinds of node sit on it:
 * a write-up, which is a bordered pill you can open, and an event — a track
 * test — which is a dot on the line with a date and nothing behind it. The
 * distinction is the point: it shows the work and the moments it was put in
 * front of a real car, in the order they happened.
 *
 * The chain wraps rather than scrolling, so it needs no separate narrow
 * layout; the connectors are the same ones the tree uses on its branches.
 */

function WriteUpNode({
  node,
  isActive,
}: {
  node: ProjectTimelineNode;
  isActive: boolean;
}) {
  return (
    <Link
      href={node.href as string}
      aria-current={isActive ? "page" : undefined}
      title={node.date ? `${node.title ?? node.label} · ${node.date}` : undefined}
      className={[
        "inline-flex items-baseline gap-2 border px-2.5 py-1 text-sm transition-colors",
        isActive
          ? "border-accent bg-accent/10 text-accent"
          : "border-line bg-card text-ink hover:border-accent hover:text-accent",
      ].join(" ")}
    >
      <span>{node.label}</span>
      {node.date ? (
        <span className="text-xs text-muted">{node.date}</span>
      ) : null}
    </Link>
  );
}

function EventNode({ node }: { node: ProjectTimelineNode }) {
  return (
    <span
      title={node.title ?? node.label}
      className="inline-flex items-baseline gap-2 py-1 text-sm text-muted"
    >
      <span
        aria-hidden
        className="relative top-[-2px] inline-block h-[7px] w-[7px] shrink-0 rotate-45 bg-line"
      />
      <span>{node.label}</span>
      {node.date ? <span className="text-xs">{node.date}</span> : null}
    </span>
  );
}

function Branch({
  branch,
  activeNodeId,
}: {
  branch: ProjectTimelineBranch;
  activeNodeId?: string;
}) {
  return (
    <li className="flex flex-wrap items-center gap-y-2">
      {branch.label ? (
        <>
          <span className="mr-0 text-xs uppercase tracking-[0.12em] text-muted">
            {branch.label}
          </span>
          <span aria-hidden className="mx-2 w-3 border-t border-line sm:w-4" />
        </>
      ) : null}
      {branch.nodes.map((node, i) => (
        <span key={node.id} className="flex items-center">
          {i > 0 ? (
            <span
              aria-hidden
              className="mx-1.5 w-3 border-t border-line sm:mx-2 sm:w-4"
            />
          ) : null}
          {node.href ? (
            <WriteUpNode node={node} isActive={activeNodeId === node.id} />
          ) : (
            <EventNode node={node} />
          )}
        </span>
      ))}
    </li>
  );
}

export function ProjectTimeline({
  trunkId,
  activeNodeId,
  className,
}: {
  /** Which project's detail to render, by trunk id. */
  trunkId: string;
  /** Highlights a node when the current page is one of the write-ups. */
  activeNodeId?: string;
  className?: string;
}) {
  const branches = projectTimelineFor(trunkId);
  if (!branches) return null;

  return (
    <nav
      aria-label="Project progress"
      className={["not-prose", className].filter(Boolean).join(" ")}
    >
      <ol className="space-y-4">
        {branches.map((branch) => (
          <Branch
            key={branch.id}
            branch={branch}
            activeNodeId={activeNodeId}
          />
        ))}
      </ol>
    </nav>
  );
}
