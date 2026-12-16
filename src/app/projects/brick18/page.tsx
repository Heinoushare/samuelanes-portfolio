import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ProjectHeader } from "@/components/ProjectHeader";
import { ProjectTimeline } from "@/components/ProjectTimeline";
import {
  brick18BoardTop,
  brick18GripperCycle,
  brick18Logo,
} from "@/content/images";
import { pageMetadata } from "@/content/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Brick18",
  description:
    "A robot that builds LEGO models a visitor designs on a laptop, for CMU's Build18 festival. A converted 3D printer for motion, a custom STM32 toolhead board, and a gripper problem with no rotational axis to solve it.",
  image: brick18BoardTop,
  path: "/projects/brick18",
  type: "website",
});

const posts = [
  {
    href: "/projects/brick18/toolhead-design",
    kicker: "Mechanical · Nov 2026",
    title: "Toolhead and Gripper Design",
    blurb:
      "Picking up a LEGO brick is easy. Letting go of one is not. The published method twists the brick free, and a converted 3D printer has no axis that twists — so the release has to come from somewhere else.",
    status: "In design",
    // centre-cropping this one hides the panel labels
    imageClass: "object-top",
    skills: ["Mechanism Design", "Actuator Selection", "Prior Art Review"],
    image: brick18GripperCycle,
    alt: "Three-panel diagram of the gripper's approach, grip and eject cycle",
  },
  {
    href: "/projects/brick18/pcb-design",
    kicker: "Electronics · Nov–Dec 2026",
    title: "Toolhead Controller Board",
    blurb:
      "My first PCB. It had to be designed before the team had chosen a gripper and with no time for a second revision, so it drives all three candidates — and keeps working if the microcontroller does not.",
    status: "Designed · Not yet ordered",
    skills: ["Altium Designer", "STM32", "PCB Layout", "Design for Manufacture"],
    image: brick18BoardTop,
    alt: "Top-side render of the Brick18 toolhead controller board",
  },
];

export default function Brick18Page() {
  return (
    <article className="mx-auto max-w-5xl px-5 py-16">
      <ProjectHeader
        kicker="Carnegie Mellon Build18 · Five-person team"
        title="Brick18"
        titleImage={brick18Logo}
        outcome="A robot that builds the LEGO model you design. A visitor lays out a structure in a grid editor on a laptop, presses Build, and watches it go up brick by brick. I work on the toolhead — the gripper that has to pick up a brick, seat it, and let go of it again, and the board that drives it."
        meta="Nov 2026–present · Carnegie Mellon University · Toolhead mechanics and electronics"
        stack="Altium Designer · STM32G431 · JLCPCB PCBA · G-code motion"
        status="In development · Demo Day Jan 2027"
      />

      <section className="mt-12 max-w-3xl space-y-4 text-[17px] leading-relaxed text-ink/90">
        <h2 className="font-serif text-2xl text-ink">Build18</h2>
        <p>
          Build18 is Carnegie Mellon&rsquo;s student engineering festival. Teams
          propose a project in the fall, build it over Build Week in January,
          and show it at Demo Day at the end of the week. The constraint that
          shapes everything is the calendar: the build is five days long, so
          anything with a lead time — a part, a board, a revision — has to be
          settled before the week starts, not during it.
        </p>
        <p>
          We applied to the Track 2 tier, which requires an interview. After it
          we were awarded an additional $332 — the full amount we had asked for
          — bringing the approved budget to $582. That is what made a converted
          printer and a custom board possible rather than a cardboard
          demonstration.
        </p>
      </section>

      <section className="mt-12 max-w-3xl space-y-4 text-[17px] leading-relaxed text-ink/90">
        <h2 className="font-serif text-2xl text-ink">How It Works</h2>
        <p>
          The heavy computation runs on a laptop: a grid editor where the
          visitor places bricks, and a planner that turns that layout into an
          ordered sequence of physical placements — bottom up, checking that
          each brick is supported and that the toolhead can actually reach it
          without colliding with what is already built.
        </p>
        <p>
          Motion comes from a consumer 3D printer with the hot end and heater
          removed, used as an XYZ positioner and driven by G-code streamed from
          the laptop one command at a time rather than as a sliced print job.
          Buying motion this way instead of building a gantry from scratch is
          what makes the schedule survivable, and it is the decision the rest of
          the design has to live with: a printer gantry gives three linear axes
          and nothing that rotates.
        </p>
        <p>
          On the toolhead itself, a microcontroller handles the things that have
          to happen close to the gripper — driving the actuator, reading
          sensors, reporting faults — while the laptop stays in charge of
          sequencing. Bricks are presented at known pickup coordinates by a
          gravity-fed magazine.
        </p>
      </section>

      <section className="mt-16 border-t border-line pt-10">
        <h2 className="text-xs uppercase tracking-[0.14em] text-muted">
          How This Went
        </h2>
        <p className="mt-3 max-w-2xl text-sm text-muted">
          From forming the team to the work the write-ups below cover.
        </p>
        <ProjectTimeline className="mt-8" trunkId="brick18" />
      </section>

      <section className="mt-16 border-t border-line pt-10">
        <h2 className="text-xs uppercase tracking-[0.14em] text-muted">
          Write-Ups
        </h2>
        <div className="mt-6 grid gap-8 md:grid-cols-2">
          {posts.map((post) => (
            <Link
              key={post.href}
              href={post.href}
              className="group flex flex-col"
            >
              <div className="overflow-hidden border border-line bg-card">
                <Image
                  src={post.image}
                  alt={post.alt}
                  className={[
                    "h-44 w-full bg-white object-cover",
                    post.imageClass ?? "object-center",
                  ].join(" ")}
                />
              </div>
              <p className="mt-4 text-xs uppercase tracking-[0.12em] text-muted">
                {post.kicker}
              </p>
              <h3 className="mt-2 font-serif text-2xl leading-snug text-ink group-hover:underline">
                {post.title}
              </h3>
              <p className="mt-2 flex-1 text-[15px] leading-relaxed text-muted">
                {post.blurb}
              </p>
              <ul className="mt-4 flex flex-wrap gap-x-2 gap-y-2 border-t border-line pt-4">
                {post.skills.map((skill) => (
                  <li
                    key={skill}
                    className="border border-line px-2 py-0.5 text-[11px] uppercase tracking-[0.08em] text-muted"
                  >
                    {skill}
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-xs uppercase tracking-[0.12em] text-accent">
                {post.status}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </article>
  );
}
