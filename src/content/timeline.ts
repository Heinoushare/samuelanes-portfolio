/**
 * The branching timeline.
 *
 * A trunk node is a skill or a team that kicked off work: it links to a
 * section page. Branches come off a trunk and carry the write-ups
 * themselves, in the order they happened.
 *
 * The trunk is ordered by how much each one led to rather than strictly by
 * date, so the periods below are not monotonic — Sabacc sits before FTC
 * despite starting later. Treat `period` as a label on a node, not as a
 * position on an axis.
 *
 * A branch is given a `label` only when it carries more than one node;
 * a single-node branch is just the project it leads to.
 */

export type TimelineNode = {
  id: string;
  /** Short label for the diagram. */
  label: string;
  /** Full page title, for tooltips and assistive text. */
  title: string;
  href: string;
  period: string;
};

export type TimelineBranch = {
  id: string;
  /** Present only when the branch carries more than one node. */
  label?: string;
  nodes: TimelineNode[];
};

export type TimelineTrunk = TimelineNode & {
  /** One line on what this node set off. */
  blurb: string;
  branches: TimelineBranch[];
};

export const timeline: TimelineTrunk[] = [
  {
    id: "arduino",
    label: "Arduino",
    title: "Embedded Projects",
    href: "/projects/embedded",
    period: "2021",
    blurb: "Microcontrollers, soldering, and things that move",
    branches: [
      {
        id: "sailboat",
        nodes: [
          {
            id: "sailboat",
            label: "Sailboat",
            title: "Remote-Control Sailboat",
            href: "/projects/embedded/sailboat",
            period: "2023",
          },
        ],
      },
      {
        id: "timer",
        nodes: [
          {
            id: "timer",
            label: "Speedcubing Timer",
            title: "Speedcubing Timer",
            href: "/projects/embedded/speedcubing-timer",
            period: "2022–2023",
          },
        ],
      },
    ],
  },
  {
    id: "sabacc",
    label: "Sabacc",
    title: "Real-Time Multiplayer Card Game",
    href: "/projects/sabacc",
    period: "2023–present",
    blurb: "Shipping software other people depend on",
    branches: [],
  },
  {
    id: "ftc",
    label: "FTC",
    title: "Robot Autonomy and Controls",
    href: "/projects/ftc",
    period: "2022–2026",
    blurb: "Four seasons of competitive robotics software",
    branches: [
      {
        id: "command-framework",
        nodes: [
          {
            id: "command-framework",
            label: "Command Framework",
            title: "Concurrent Subsystem Control",
            href: "/projects/ftc/command-framework",
            period: "2023–2026",
          },
        ],
      },
      {
        id: "localization",
        nodes: [
          {
            id: "localization",
            label: "Localization",
            title: "Localization and Navigation",
            href: "/projects/ftc/localization",
            period: "2023–2024",
          },
        ],
      },
      {
        id: "vision",
        nodes: [
          {
            id: "vision",
            label: "Vision",
            title: "Computer Vision Pipelines",
            href: "/projects/ftc/vision",
            period: "2023–2024",
          },
        ],
      },
      {
        id: "turret",
        nodes: [
          {
            id: "turret",
            label: "Turret",
            title: "Turret Aiming and Launch Control",
            href: "/projects/ftc/turret",
            period: "2025–2026",
          },
        ],
      },
    ],
  },
  {
    id: "brick18",
    label: "Brick18",
    title: "Brick18 Toolhead Controller",
    href: "/projects/brick18",
    period: "2026–present",
    blurb: "Toolhead mechanics and electronics for a LEGO-building robot",
    branches: [
      {
        id: "toolhead-design",
        nodes: [
          {
            id: "toolhead-design",
            label: "Toolhead",
            title: "Toolhead and Gripper Design",
            href: "/projects/brick18/toolhead-design",
            period: "Nov 2026–",
          },
        ],
      },
      {
        id: "pcb-design",
        nodes: [
          {
            id: "pcb-design",
            label: "PCB",
            title: "Toolhead Controller Board",
            href: "/projects/brick18/pcb-design",
            period: "Nov–Dec 2026",
          },
        ],
      },
    ],
  },
  {
    id: "cmr",
    label: "CMR",
    title: "Carnegie Mellon Racing",
    href: "/projects/fsae",
    period: "2026–present",
    blurb: "Driverless path planning and regenerative braking",
    branches: [
      {
        id: "regen",
        label: "Regen",
        nodes: [
          {
            id: "regen-design",
            label: "Control Design",
            title: "Regenerative Braking Control Design",
            href: "/projects/fsae/regen-design",
            period: "Sept 2026",
          },
          {
            id: "vehicle-dynamics",
            label: "Dynamics Modeling",
            title: "Regen Braking Dynamics Modeling",
            href: "/projects/fsae/vehicle-dynamics",
            period: "Oct 2026",
          },
        ],
      },
      {
        id: "delaunay",
        label: "Delaunay",
        nodes: [
          {
            id: "delaunay-v0",
            label: "V0",
            title: "Delaunay V0",
            href: "/projects/fsae/delaunay-v0",
            period: "Oct 2026",
          },
          {
            id: "delaunay-tests",
            label: "Testing",
            title: "Testing the Path Planner",
            href: "/projects/fsae/delaunay-tests",
            period: "Oct–Nov 2026",
          },
          {
            id: "recursive-delaunay",
            label: "Recursive",
            title: "Recursive Delaunay",
            href: "/projects/fsae/recursive-delaunay",
            period: "Nov 2026",
          },
        ],
      },
    ],
  },
];

/* ------------------------------------------------- per-project timelines -- */

/**
 * A detailed timeline for a single project, shown on that project's own page
 * in place of the whole tree.
 *
 * Where the tree answers "what did this lead to", this answers "how did it
 * actually go" — write-ups and the track tests between them, interleaved in
 * the order they happened. Only projects with enough history to be worth
 * charting get one; the rest fall back to no timeline at all.
 */

export type ProjectTimelineNode = {
  id: string;
  /** Short label for the diagram. */
  label: string;
  /** Full title, for tooltips and assistive text. Defaults to `label`. */
  title?: string;
  /**
   * Present when there is a write-up behind this node. A node without one is
   * an event on the line rather than a document, and renders unlinked.
   */
  href?: string;
  /** Display date. Omitted when the date is not yet settled. */
  date?: string;
};

export type ProjectTimelineBranch = {
  id: string;
  /** Names the lane. Omitted when the project is a single chain. */
  label?: string;
  nodes: ProjectTimelineNode[];
};

/** Keyed by trunk id, so a project page looks up its own detail. */
export const projectTimelines: Record<string, ProjectTimelineBranch[]> = {
  brick18: [
    {
      id: "brick18",
      nodes: [
        {
          id: "team-formed",
          label: "Team Formed",
          title: "Team formed, 6 October 2026",
          date: "Oct 6, 2026",
        },
        {
          id: "track2-interview",
          label: "Track 2 Interview",
          title: "Build18 Track 2 funding interview, 25 October 2026",
          date: "Oct 25, 2026",
        },
        {
          id: "ri-interview",
          label: "Interviewed Ruixuan Liu",
          title: "Met Ruixuan Liu of the CMU Robotics Institute, 3 November 2026",
          date: "Nov 3, 2026",
        },
        {
          id: "track2-approval",
          label: "Track 2 Approval",
          title: "Track 2 funding approved, 3 November 2026",
          date: "Nov 3, 2026",
        },
        {
          id: "design-started",
          label: "PCB and Toolhead Design Started",
          title: "PCB and toolhead design started",
          date: "Nov 2026",
        },
      ],
    },
  ],
  cmr: [
    {
      id: "regen",
      label: "Regen",
      nodes: [
        {
          id: "regen-design",
          label: "Control Design",
          title: "Regenerative Braking Control Design",
          href: "/projects/fsae/regen-design",
          date: "Sept 2026",
        },
        {
          id: "regen-test-0926",
          label: "Track Testing",
          title: "Track test, 26 September 2026",
          date: "Sept 26, 2026",
        },
        {
          id: "regen-test-1003",
          label: "Track Testing",
          title: "Track test, 3 October 2026",
          date: "Oct 3, 2026",
        },
        {
          id: "vehicle-dynamics",
          label: "Dynamics Modeling",
          title: "Regen Braking Dynamics Modeling",
          href: "/projects/fsae/vehicle-dynamics",
          date: "Oct 2026",
        },
      ],
    },
    {
      id: "delaunay",
      label: "Delaunay",
      nodes: [
        {
          id: "delaunay-v0",
          label: "V0",
          title: "Delaunay V0",
          href: "/projects/fsae/delaunay-v0",
          date: "Oct 2026",
        },
        {
          id: "delaunay-test-1025",
          label: "Track Testing",
          title: "Track test, 25 October 2026",
          href: "/projects/fsae/delaunay-v0#track",
          date: "Oct 25, 2026",
        },
        {
          id: "delaunay-tests",
          label: "Testing the Path Planner",
          title: "Testing the Path Planner",
          href: "/projects/fsae/delaunay-tests",
          date: "Oct–Nov 2026",
        },
        {
          id: "recursive-delaunay",
          label: "Recursive Delaunay",
          title: "Recursive Delaunay",
          href: "/projects/fsae/recursive-delaunay",
          date: "Nov 2026",
        },
        {
          id: "delaunay-test-1121",
          label: "Track Testing",
          title: "Track test, 21 November 2026",
          href: "/projects/fsae/recursive-delaunay#track",
          date: "Nov 21, 2026",
        },
        {
          id: "delaunay-rewrite",
          label: "Delaunay Rewrite",
          title: "Delaunay Rewrite",
        },
      ],
    },
  ],
};

/** The detailed timeline for a trunk, when it has one worth showing. */
export function projectTimelineFor(
  trunkId: string,
): ProjectTimelineBranch[] | undefined {
  const branches = projectTimelines[trunkId];
  return branches && branches.length > 0 ? branches : undefined;
}

export type TimelineActive = {
  /** The trunk whose subtree contains the current page, if any. */
  trunkId?: string;
  /** The branch node for the current page, when the page is a write-up. */
  nodeId?: string;
};

/**
 * Which part of the timeline the given path sits in.
 *
 * An exact match on a trunk href highlights that trunk alone. An exact match
 * on a branch node highlights the node and the trunk it hangs off, so a
 * write-up page shows its own lineage.
 */
export function activeFor(pathname: string): TimelineActive {
  const path = pathname.replace(/\/+$/, "") || "/";
  for (const trunk of timeline) {
    if (trunk.href === path) return { trunkId: trunk.id };
    for (const branch of trunk.branches) {
      for (const node of branch.nodes) {
        if (node.href === path) return { trunkId: trunk.id, nodeId: node.id };
      }
    }
  }
  return {};
}

/** Every node in the timeline, trunk and branch alike. */
export function allNodes(): TimelineNode[] {
  return timeline.flatMap((trunk) => [
    trunk,
    ...trunk.branches.flatMap((branch) => branch.nodes),
  ]);
}
