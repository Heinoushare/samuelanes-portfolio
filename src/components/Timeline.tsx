import Link from "next/link";
import {
  timeline,
  type TimelineActive,
  type TimelineBranch,
  type TimelineNode,
  type TimelineTrunk,
} from "@/content/timeline";

/**
 * Design A — vertical spine, branches to the right.
 *
 * Reads like `git log --graph`: one continuous trunk line down the left, a
 * horizontal tick out to each branch, and multi-node branches chaining
 * left to right in the order the work happened. Already a column, so it
 * needs no separate mobile layout.
 */

function NodePill({
  node,
  isActive,
  isTrunkOfActive,
}: {
  node: TimelineNode;
  isActive: boolean;
  isTrunkOfActive: boolean;
}) {
  return (
    <Link
      href={node.href}
      aria-current={isActive ? "page" : undefined}
      title={`${node.title} · ${node.period}`}
      className={[
        "inline-flex items-baseline gap-2 border px-2.5 py-1 text-sm transition-colors",
        isActive
          ? "border-accent bg-accent/10 text-accent"
          : isTrunkOfActive
            ? "border-line bg-card text-ink hover:border-accent hover:text-accent"
            : "border-line bg-card text-ink/90 hover:border-accent hover:text-accent",
      ].join(" ")}
    >
      <span>{node.label}</span>
      <span className="text-xs text-muted">{node.period}</span>
    </Link>
  );
}

function Branch({
  branch,
  active,
  trunkIsActive,
}: {
  branch: TimelineBranch;
  active: TimelineActive;
  trunkIsActive: boolean;
}) {
  return (
    <li className="relative">
      {/* tick from the trunk spine out to this branch */}
      <span
        aria-hidden
        className="absolute -left-[21px] top-[14px] w-[21px] border-t border-line"
      />
      <div className="flex flex-wrap items-center gap-y-2">
        {branch.label ? (
          <>
            <span className="mr-0 text-xs uppercase tracking-[0.12em] text-muted">
              {branch.label}
            </span>
            <span
              aria-hidden
              className="mx-2 w-3 border-t border-line sm:w-4"
            />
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
            <NodePill
              node={node}
              isActive={active.nodeId === node.id}
              isTrunkOfActive={trunkIsActive}
            />
          </span>
        ))}
      </div>
    </li>
  );
}

function Trunk({
  trunk,
  active,
  isLast,
}: {
  trunk: TimelineTrunk;
  active: TimelineActive;
  isLast: boolean;
}) {
  const trunkIsActive = active.trunkId === trunk.id;
  const trunkIsThePage = trunkIsActive && !active.nodeId;

  return (
    <li className={["relative pl-7", isLast ? "pb-0" : "pb-7"].join(" ")}>
      {/* The trunk spine. It runs to the next trunk dot, except on the last
          trunk where it stops at the final branch tick so nothing dangles. */}
      {!isLast || trunk.branches.length > 0 ? (
        <span
          aria-hidden
          className={[
            "absolute left-[6px] top-3 w-px bg-line",
            isLast ? "bottom-[15px]" : "bottom-0",
          ].join(" ")}
        />
      ) : null}

      {/* trunk dot */}
      <span
        aria-hidden
        className={[
          "absolute left-0 top-[7px] h-[13px] w-[13px] rounded-full border-2 bg-paper",
          trunkIsActive ? "border-accent" : "border-muted",
        ].join(" ")}
      />

      <Link
        href={trunk.href}
        aria-current={trunkIsThePage ? "page" : undefined}
        className="group inline-flex items-baseline gap-3"
      >
        <span
          className={[
            "font-serif text-xl leading-none transition-colors",
            trunkIsActive
              ? "text-accent"
              : "text-ink group-hover:text-accent",
          ].join(" ")}
        >
          {trunk.label}
        </span>
        <span className="text-xs text-muted">{trunk.period}</span>
      </Link>
      <p className="mt-1 text-sm text-muted">{trunk.blurb}</p>

      {trunk.branches.length > 0 ? (
        <ul className="mt-3 space-y-2.5">
          {trunk.branches.map((branch) => (
            <Branch
              key={branch.id}
              branch={branch}
              active={active}
              trunkIsActive={trunkIsActive}
            />
          ))}
        </ul>
      ) : null}
    </li>
  );
}

export function Timeline({
  active = {},
  className,
}: {
  active?: TimelineActive;
  className?: string;
}) {
  return (
    <nav
      aria-label="Project timeline"
      className={["not-prose", className].filter(Boolean).join(" ")}
    >
      <ol className="relative">
        {timeline.map((trunk, i) => (
          <Trunk
            key={trunk.id}
            trunk={trunk}
            active={active}
            isLast={i === timeline.length - 1}
          />
        ))}
      </ol>
    </nav>
  );
}
