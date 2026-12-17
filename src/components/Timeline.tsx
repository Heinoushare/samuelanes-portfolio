import Link from "next/link";
import {
  timeline,
  type TimelineActive,
  type TimelineBranch,
  type TimelineNode,
  type TimelineTrunk,
} from "@/content/timeline";

/**
 * The timeline has two layouts over one data model, chosen by CSS alone.
 *
 * Wide and landscape (the `rail` variant, defined in globals.css): a
 * horizontal rail running left to right with the trunk nodes on it and every
 * branch lifting into its own lane above — a map, meant to be taken in at a
 * glance, with density visible as lane count.
 *
 * Everywhere else: a vertical spine that reads like `git log --graph`, one
 * continuous trunk down the left with a tick out to each branch. It is
 * already a column, so it reflows to any width without a special case.
 *
 * Both markups render; `display: none` hides one, which also removes it from
 * the accessibility tree, so only one set of links is ever exposed. Switching
 * in CSS rather than JS keeps this a server component and avoids a layout
 * flash on first paint.
 */

/* ---------------------------------------------------------------- spine -- */

function SpineNode({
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

function SpineBranch({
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
            <SpineNode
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

function SpineTrunk({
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
            trunkIsActive ? "text-accent" : "text-ink group-hover:text-accent",
          ].join(" ")}
        >
          {trunk.label}
        </span>
        <span className="text-xs text-muted">{trunk.period}</span>
      </Link>
      <p className="mt-1 text-sm text-muted">{trunk.blurb}</p>

      {trunk.branches.length > 0 ? (
        <ul className="mt-3 space-y-2.5">
          {/* Reversed, like the trunks above: the spine reads newest-first all
              the way down. This is also the rail's top-down lane order, since
              the rail stacks the same array with flex-col-reverse. Nodes
              *within* a branch stay in source order — they are a progression
              (V0 → Testing → Recursive) and only read forwards. */}
          {[...trunk.branches].reverse().map((branch) => (
            <SpineBranch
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

function Spine({ active }: { active: TimelineActive }) {
  // Newest trunk first. A vertical spine is read top-down, and `git log` — the
  // thing this layout imitates — is itself reverse-chronological, so the most
  // recent work leads instead of 2021 Arduino. Branches inside each trunk are
  // reversed to match (see SpineTrunk), which also lines the spine up with the
  // rail: the rail stacks its lanes with flex-col-reverse, so both layouts now
  // read the same branch order from the top down.
  const trunks = [...timeline].reverse();

  return (
    <ol className="relative">
      {trunks.map((trunk, i) => (
        <SpineTrunk
          key={trunk.id}
          trunk={trunk}
          active={active}
          isLast={i === trunks.length - 1}
        />
      ))}
    </ol>
  );
}

/* ----------------------------------------------------------------- rail -- */

const LANE_H = 38; // vertical pitch between branch lanes

function RailNode({
  node,
  isActive,
}: {
  node: TimelineNode;
  isActive: boolean;
}) {
  return (
    <Link
      href={node.href}
      aria-current={isActive ? "page" : undefined}
      title={`${node.title} · ${node.period}`}
      className={[
        "inline-flex shrink-0 whitespace-nowrap border px-2 py-0.5 text-[13px] transition-colors",
        isActive
          ? "border-accent bg-accent/10 text-accent"
          : "border-line bg-card text-ink/90 hover:border-accent hover:text-accent",
      ].join(" ")}
    >
      {node.label}
    </Link>
  );
}

function RailTrunk({
  trunk,
  active,
  laneCount,
  isLast,
}: {
  trunk: TimelineTrunk;
  active: TimelineActive;
  laneCount: number;
  isLast: boolean;
}) {
  const trunkIsActive = active.trunkId === trunk.id;
  const aboveHeight = laneCount * LANE_H;

  return (
    <div className="relative flex shrink-0 flex-col">
      {/* Lanes above the rail. These are in normal flow so the widest lane
          sets the column width; only the risers are positioned. */}
      <div
        className="flex flex-col-reverse justify-start"
        style={{ height: aboveHeight }}
      >
        {trunk.branches.map((branch, laneIndex) => (
          <div
            key={branch.id}
            className="relative flex items-center gap-1.5"
            style={{ height: LANE_H }}
          >
            {/* riser from this lane down to the rail */}
            <span
              aria-hidden
              className="absolute left-[5px] w-px bg-line"
              style={{ top: "50%", height: laneIndex * LANE_H + LANE_H / 2 + 6 }}
            />
            <span aria-hidden className="w-5 border-t border-line" />
            {branch.label ? (
              <>
                <span className="whitespace-nowrap text-[10px] uppercase tracking-[0.12em] text-muted">
                  {branch.label}
                </span>
                <span aria-hidden className="w-3 border-t border-line" />
              </>
            ) : null}
            {branch.nodes.map((node, i) => (
              <span key={node.id} className="flex items-center">
                {i > 0 ? (
                  <span aria-hidden className="w-3 border-t border-line" />
                ) : null}
                <RailNode node={node} isActive={active.nodeId === node.id} />
              </span>
            ))}
            {/* keeps a gap before the next column; the last column needs no
                trailing gap, and without this the rail overflows its
                container by exactly this much at the 64rem breakpoint */}
            {!isLast ? <span aria-hidden className="w-8 shrink-0" /> : null}
          </div>
        ))}
      </div>

      {/* the rail itself */}
      <div className="relative flex h-3 items-center">
        <span
          aria-hidden
          className={[
            "absolute left-0 h-full border-t border-line",
            isLast ? "w-[11px]" : "w-full",
          ].join(" ")}
          style={{ top: "50%" }}
        />
        <span
          aria-hidden
          className={[
            "relative z-10 h-[11px] w-[11px] rounded-full border-2 bg-paper",
            trunkIsActive ? "border-accent" : "border-muted",
          ].join(" ")}
        />
      </div>

      {/* trunk label under the rail */}
      <div className={["mt-2", isLast ? "" : "pr-10"].join(" ")}>
        <Link
          href={trunk.href}
          aria-current={trunkIsActive && !active.nodeId ? "page" : undefined}
          className="group block"
        >
          <span
            className={[
              "whitespace-nowrap font-serif text-lg leading-none transition-colors",
              trunkIsActive ? "text-accent" : "text-ink group-hover:text-accent",
            ].join(" ")}
          >
            {trunk.label}
          </span>
          <span className="mt-1 block whitespace-nowrap text-[11px] text-muted">
            {trunk.period}
          </span>
        </Link>
      </div>
    </div>
  );
}

function Rail({ active }: { active: TimelineActive }) {
  // every column reserves the same height above the rail, so the rail is level
  const laneCount = Math.max(
    1,
    ...timeline.map((trunk) => trunk.branches.length),
  );

  return (
    // The rail is a diagram, not prose, so it bleeds past the text column to
    // buy width the trunk list needs as it grows. overflow-x-auto remains the
    // backstop: if the rail ever outgrows even this, it scrolls instead of
    // clipping.
    <div className="-mx-5 overflow-x-auto px-5 pb-1 rail:-mx-14">
      <div className="mx-auto flex w-max items-end gap-0">
        {timeline.map((trunk, i) => (
          <RailTrunk
            key={trunk.id}
            trunk={trunk}
            active={active}
            laneCount={laneCount}
            isLast={i === timeline.length - 1}
          />
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------- exported -- */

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
      <div className="rail:hidden">
        <Spine active={active} />
      </div>
      <div className="hidden rail:block">
        <Rail active={active} />
      </div>
    </nav>
  );
}
