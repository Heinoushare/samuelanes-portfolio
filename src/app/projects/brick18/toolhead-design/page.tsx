import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ProjectHeader } from "@/components/ProjectHeader";
import { brick18GripperCycle, brick18RiInterview } from "@/content/images";
import { pageMetadata } from "@/content/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Brick18 Toolhead and Gripper Design",
  description:
    "Picking up a LEGO brick is easy; letting go of one is not. The published method releases by twisting, and a converted 3D printer has no axis that twists — so the release has to come from a sleeve that retracts in a straight line.",
  image: brick18GripperCycle,
  path: "/projects/brick18/toolhead-design",
});

export default function ToolheadDesignPage() {
  return (
    <article className="mx-auto max-w-3xl px-5 py-16">
      <ProjectHeader
        kicker="Brick18 · Toolhead mechanics"
        title="Toolhead and Gripper Design"
        outcome="Picking up a LEGO brick is easy. Letting go of one is the problem. The stud friction that makes a brick stay where you put it is the same friction that makes it follow the gripper back up — and the published solution releases by twisting, which is the one motion a converted 3D printer cannot make."
        meta="Nov 2026–present · Carnegie Mellon University · Team design work"
        stack="Mechanism design · Actuator selection · Prior art review"
        status="In design · Not yet built"
        links={[{ href: "/projects/brick18", label: "← Brick18" }]}
      />

      <figure className="mt-10">
        <Image
          src={brick18GripperCycle}
          // flat colour and text: palette/lossy encoding muddies both
          unoptimized
          alt="Three-panel diagram of the pick-and-place cycle. Approach: the sleeve is raised and the toolhead descends toward the brick. Grip: the sleeve has slid down over the stud and holds it. Eject: the sleeve retracts upward while the ejector stays down on the stud, pushing the brick off."
          priority
          className="h-auto w-full border border-line bg-white"
        />
        <figcaption className="mt-3 text-sm text-muted">
          The cycle. Release is the third panel: the sleeve pulls up while the
          ejector stays down on the stud, so the brick is pushed off the gripper
          rather than lifted off the model.
        </figcaption>
      </figure>

      <section className="mt-12 space-y-4 text-[17px] leading-relaxed text-ink/90">
        <h2 className="font-serif text-2xl text-ink">
          The Asymmetry of Picking and Placing
        </h2>
        <p>
          A LEGO brick is held on by interference fit. Pressing one down takes a
          definite force and holds it there indefinitely, which is exactly what
          you want from a toy and exactly what makes it awkward to automate.
          Gripping a brick is not hard: almost anything that grabs a stud will
          lift it. The hard half is the end of the cycle.
        </p>
        <p>
          When the toolhead presses a brick into place and then lifts, two
          joints are in series — the one it just made with the model below, and
          the one between the brick and the gripper. Both resist. If the
          gripper&rsquo;s hold is stronger than the joint underneath, the brick
          comes back up with the toolhead and the build is ruined, and whether
          it does depends on tolerances nobody controls: how worn the bricks
          are, how square the stack is, how far down the last press went.
          Release cannot be left to whichever joint happens to be weaker.
        </p>
      </section>

      <section className="mt-12 space-y-4 text-[17px] leading-relaxed text-ink/90">
        <h2 className="font-serif text-2xl text-ink">
          The Concept: Push Against the Brick, Not Up Away From It
        </h2>
        <p>
          A printer gantry gives three linear axes and nothing that rotates, so
          the release has to be produced by something that moves in a straight
          line. The approach we are working on separates the part that grips
          from the part that pushes. A central ejector comes down onto the stud, and a
          concentric sleeve around it slides over that same stud and holds it by
          friction. The sleeve extends to pick a brick up, carries it through
          the move and the seating press, and then{" "}
          <span className="text-ink">retracts past the ejector</span> to let go.
        </p>
        <p>
          The point of the geometry is that the ejector is bearing down on the
          brick while the sleeve pulls off it, so the release force is reacted
          against the brick itself rather than against the joint holding it to
          the model. The toolhead never has to out-pull the connection it just
          made. Seating force comes from the printer&rsquo;s Z axis, which
          already has the rigidity and the resolution for it; the actuator only
          has to move the sleeve.
        </p>
        <p>
          That turns a gripping problem into a short, linear actuation problem —
          which is the form the rest of the toolhead is built around, and the
          reason the controller board carries drivers for a solenoid, a micro
          servo and a linear actuator rather than committing to one.
        </p>
      </section>

      <section className="mt-12 space-y-4 text-[17px] leading-relaxed text-ink/90">
        <h2 className="font-serif text-2xl text-ink">The Actuator Debate</h2>
        <p>
          Two candidates have stayed in contention for driving that motion, and
          the argument between them does not resolve cleanly, because each one
          is simple in the place the other is complicated.
        </p>
        <p>
          <span className="text-ink">A solenoid</span> is as easy as firmware
          gets. Energise a pin and the plunger moves; drop the duty cycle and it
          holds. There is almost no control logic to write and nothing to tune.
          The cost lands everywhere else. Electrically it needs a MOSFET sized
          for the inrush and a flyback diode to absorb the kick when the coil
          collapses, and it will cook itself if you hold it at full power, which
          is why the drive has to pull in hard and then back off. Mechanically
          it gives one fixed stroke with no control over the travel, it is
          weakest at the start of that stroke, and it arrives at both ends by
          slamming.
        </p>
        <p>
          <span className="text-ink">A linear actuator</span> inverts that. The
          travel is controlled, it holds position without drawing current, and
          the force is predictable across the stroke — all the mechanical
          problems the solenoid creates simply are not there. In exchange, the
          firmware gets real: an H-bridge to drive, direction and current limits
          to enforce, a limit switch to watch, fault conditions to handle, and a
          slower motion to sequence around.
        </p>
        <p>
          Picking correctly needs numbers we do not have yet — how far the
          sleeve has to travel and how much force it takes to strip it off a
          stud — and those come from a toolhead that does not exist. That is the
          reasoning behind the controller board: rather than guess, it carries a
          low-side MOSFET for the solenoid and an H-bridge for the actuator side
          by side, so this argument can be settled by testing a mechanism rather
          than by predicting one. The board is written up{" "}
          <Link
            href="/projects/brick18/pcb-design"
            className="text-accent underline-offset-4 hover:underline"
          >
            here
          </Link>
          .
        </p>
      </section>

      <figure className="mt-10">
        <Image
          src={brick18RiInterview}
          alt="The Brick18 team with Ruixuan Liu in the Gates Center at Carnegie Mellon's School of Computer Science"
          className="h-auto w-full border border-line bg-white"
        />
        <figcaption className="mt-3 text-sm text-muted">
          Meeting Ruixuan Liu of the CMU Robotics Institute, whose research on
          robotic LEGO assembly is the closest prior art to what we are
          building.
        </figcaption>
      </figure>

      <section className="mt-12 space-y-4 text-[17px] leading-relaxed text-ink/90">
        <h2 className="font-serif text-2xl text-ink">
          Talking to the People Who Did It First
        </h2>
        <p>
          Robotic LEGO assembly is a solved problem in research, and the closest
          work is from CMU&rsquo;s own Robotics Institute. Ruixuan Liu is a PhD
          student there whose research line is exactly this: a lightweight
          end-of-arm tool that assembles and disassembles brick structures, a
          study of when stacked assemblies are physically stable, and systems
          that turn a text prompt into a buildable model. Rather than work the
          release problem from scratch, we asked him to meet with us.
        </p>
        <p>
          The direct answer was no. His tool releases with an{" "}
          <span className="text-ink">insert-and-twist</span> motion — it engages
          a stud and rotates to break the grip — and a converted printer has no
          axis that rotates. That part of the work does not transfer, which is
          why our release is a sleeve retracting in a straight line instead.
        </p>
        <p>
          The useful part of the conversation was not about the mechanism at
          all. His warning was about wear: the gripper contacts a stud on every
          single placement, and over a few hundred cycles those contact surfaces
          degrade and the clutch force falls off. A gripper that holds a brick
          reliably on its first pick will start dropping them later, and
          3D-printed parts — which is what ours will be — lose it fastest. The
          failure does not announce itself, it just gradually becomes
          unreliable.
        </p>
        <p>
          That reframed the design goal. A gripper only has to survive one
          afternoon, but it has to survive{" "}
          <span className="text-ink">all</span> of that afternoon, in front of
          people, after however many cycles of testing came before it. So we are
          working in two directions at once: make the contacting parts as
          durable as we can, and make the toolhead quick to swap, so a worn
          gripper on Demo Day is a part change rather than the end of the demo.
        </p>
      </section>

   </article>
  );
}
