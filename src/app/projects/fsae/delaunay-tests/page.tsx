import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ProjectHeader } from "@/components/ProjectHeader";
import { Chapter, Result, Step } from "@/components/Story";
import { dlnEvalSuite, dlnTrackDesigner, dlnTrackHairpin } from "@/content/images";
import { pageMetadata } from "@/content/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Testing the Path Planner",
  description:
    "After the driverless path planner failed at track, building the thing that should have come first: a track designer that generates arbitrary course geometry, and a harness that scores the planner's midline against known ground truth.",
  image: dlnTrackHairpin,
  path: "/projects/fsae/delaunay-tests",
});

const frameGrid = [
  ["Lateral offset", "−1 m, 0 m, +1 m from the gate centre"],
  ["Heading", "−20°, 0°, +20° from perpendicular to the gate"],
  ["Per gate", "9 frames, every combination of the two"],
];

export default function DelaunayTestsPage() {
  return (
    <article className="mx-auto max-w-3xl px-5 py-10 sm:py-16">
      <ProjectHeader
        kicker="Carnegie Mellon Racing · Driverless Path Planning"
        title="Testing the Path Planner"
        outcome="My path planner worked in simulation and failed on a real track, and the reason was that I had only ever tested it on one course. So before writing a second version, I built what should have existed first: a designer that can draw any course geometry I want, and a harness that scores the planner's midline against a known centerline on every one of them."
        status="Unit Testing"
        meta="Oct–Nov 2026 · Pittsburgh, PA · Delaunay Edge Selection Lead"
        stack="C++ · Python · ROS 2 Humble · Linux · Docker"
        links={[
          {
            href: "/projects/fsae/delaunay-v0",
            label: "← The planner this tests, and how it failed",
          },
        ]}
      />

      <section className="mt-12 space-y-4 text-[17px] leading-relaxed text-ink/90">
        <p>
          The planner takes cone positions and produces a midline for the
          controller to follow. Everything I knew about whether it was any good
          came from replaying recorded sessions and from one track in the
          Formula Student Driverless Simulator. Those told me the path had got
          longer and less kinked. They could not tell me whether it was{" "}
          <em>right</em>, because a recorded session has no reference
          centerline to compare against.
        </p>
        <p>
          So the planner passed every check I had and then{" "}
          <Link
            href="/projects/fsae/delaunay-v0#track"
            className="text-accent underline-offset-4 hover:underline"
          >
            failed in the first lap at a real track
          </Link>
          , on course geometry my one simulated track happened not to contain.
          Two pieces were missing: a way to produce course geometry on demand,
          and a way to score a midline against the truth.
        </p>
      </section>

      <Chapter
        id="designer"
        number="01"
        context="Project one · Generating course geometry"
        title="A Track Designer"
      >
        <Step label="The Problem">
          <p>
            Tracks for the simulator existed as cone lists, hand-made and
            tedious to produce. If I wanted to know how the planner behaved on
            a 9 m hairpin, or on a section that doubles back parallel to
            itself, or on a course that narrows from 6 m to 3 m, I had to
            place every cone by hand. In practice that meant I never asked.
          </p>
        </Step>

        <Step label="What I Built">
          <p>
            A browser-based designer that builds a course out of measured
            segments. Straights and arcs are the primitives; each arc can be
            parameterised by its outer, inner or centerline radius, because
            which one you mean depends on what you are trying to reproduce,
            and getting that wrong silently shifts every cone. Outer is the
            default.
          </p>
          <p>
            Track width is per-segment, and where two adjacent segments differ
            the change is interpolated rather than applied instantly, at a
            rate I can set per edge. Real courses do not step from one width
            to another, and a designer that let them would generate geometry
            no planner should have to handle. Cone density is also
            per-segment, specified in meters.
          </p>
        </Step>

        <Step label="Presets and Grouping">
          <p>
            Hairpins and S-turns are presets, in both spiral and constant
            radius forms. The useful part is how they are inserted: a preset
            arrives as a single unit in the sidebar, so I can change the whole
            hairpin&rsquo;s radius or width at once, and expands into its
            component segments when I want to tune one of them. Then it
            collapses again.
          </p>
          <p>
            Segments are also draggable directly on the map, and a three-point
            curve is constructed as a biarc pair so the result stays made of
            primitives the rest of the tool understands.
          </p>
        </Step>

        <Step label="Rules as Warnings">
          <p>
            The designer knows the Formula Student geometry rules and flags
            violations — the minimum separation where two runs of track pass
            near each other, for instance — but it will still export an
            illegal course. That is deliberate. Some of the most useful test
            cases are the ones that break the rules, because the planner will
            eventually meet a course laid out slightly wrong, and I would
            rather know now.
          </p>
          <p>
            Courses load from either CSV or JSON without my having to say
            which, and the designer opens empty, so a new test case starts
            from nothing instead of from someone else&rsquo;s track.
          </p>
        </Step>

        <figure className="mt-8">
          <Image
            src={dlnTrackDesigner}
            alt="The track designer with a paperclip course loaded, showing the segment editor and generated cone layout"
            className="h-auto w-full border border-line bg-white"
          />
          <figcaption className="mt-3 text-sm text-muted">
            A course built from four segments &mdash; straight, 180&deg; arc,
            straight, 180&deg; arc &mdash; with the cone layout generated from
            it. The sidebar is where each segment&rsquo;s width, radius and
            radius reference are set; the readout gives length, gate count and
            the width range the design actually produces.
          </figcaption>
        </figure>
      </Chapter>

      <Chapter
        id="fixtures"
        number="02"
        context="Project two · What a test case actually is"
        title="From Courses to Test Cases"
      >
        <Step label="The Contract">
          <p>
            A test gives the solver cone positions and nothing else, and
            compares the midline it returns against the true centerline of the
            course it came from. That is the entire contract. The solver gets
            no ground truth, no map, and no hint about what it is driving on —
            exactly what it gets on the car.
          </p>
          <p>
            Because the designer knows where the centerline is by
            construction, every course it exports carries its own answer key.
            That is the thing recorded sessions could never provide.
          </p>
        </Step>

        <Step label="Frames">
          <p>
            A course is not one test. The planner runs ten times a second from
            wherever the car happens to be, so what matters is how it behaves
            from every plausible position and heading, not from one lucky one.
            Each gate on the course therefore generates a grid of frames:
          </p>
        </Step>

        <div className="mt-6 overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <tbody>
              {frameGrid.map(([k, v]) => (
                <tr key={k} className="border-b border-line/60">
                  <td className="py-2 pr-6 align-top text-muted">{k}</td>
                  <td className="py-2">{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-6 space-y-4 text-[17px] leading-relaxed text-ink/90">
          <p>
            For each frame the world-frame cones are transformed into the
            car&rsquo;s frame, the solver runs, and its midline is scored. A
            course with fifty gates becomes several hundred independent test
            cases, and a failure localizes to a specific place on a specific
            course at a specific approach angle rather than to &ldquo;the
            hairpin track.&rdquo;
          </p>
        </div>

        <Step label="Fixtures">
          <p>
            Courses are designs; fixtures are the per-frame inputs generated
            from them. Fixtures are derived, large, and uninteresting to read,
            so they are generated on demand, kept out of git, rebuilt when the
            design they came from changes, and deleted when their design goes
            away. The practical effect is that there is no fixture-generation
            step to remember: you run the tests and the right fixtures exist.
          </p>
        </Step>

        <Step label="Surviving the Algorithm It Tests">
          <p>
            The harness takes no position on how the solver is configured.
            Parameters can be added, removed or changed and the tests still
            run, because the only thing the harness holds the solver to is
            cones in, midline out. This mattered more than it sounds: a test
            suite that has to be updated every time you tune a parameter is a
            test suite you stop running.
          </p>
        </Step>
      </Chapter>

      <Chapter
        id="scoring"
        number="03"
        context="Project two · Turning a midline into a number"
        title="Scoring"
      >
        <Step label="Two Things Worth Measuring">
          <p>
            A midline can be wrong in two different ways, and they trade off
            against each other. It can be <strong>inaccurate</strong>: the path
            it draws does not follow the true centerline. Or it can be{" "}
            <strong>short</strong>: the path is accurate as far as it goes, but
            it stops a few meters ahead and leaves the controller with nothing
            to aim at.
          </p>
          <p>
            A planner that emits one perfect meter of path scores beautifully
            on accuracy and is useless. A planner that reaches twenty meters
            through the wrong corridor scores beautifully on reach and is
            worse than useless. So each case is scored on accuracy and on
            reach, and the case&rsquo;s overall score is the worse of the two —
            you do not get credit for the half you did well.
          </p>
        </Step>

        <Step label="Reporting">
          <p>
            The report shows all three numbers per case, the two components
            and the minimum, because collapsing to a single figure hides which
            half broke. A case counts as passed when its score clears a
            threshold I can set.
          </p>
        </Step>

        <Step label="What Is Tunable">
          <p>
            The offsets and angles that build the frame grid, the pass
            threshold, and the spacing at which the path is sampled along the
            course all live in a parameters file. Widening the angle set makes
            the suite stricter and slower; it should be a decision, not a
            constant buried in the harness.
          </p>
        </Step>
      </Chapter>

      <Chapter
        id="reports"
        number="04"
        context="Project two · Making failures legible"
        title="Reading the Results"
      >
        <Step label="The Problem">
          <p>
            A table saying that 23 cases failed tells you that something is
            wrong and nothing about what. The first version of the harness
            produced exactly that, and I could not act on it.
          </p>
        </Step>

        <Step label="What I Added">
          <p>
            The suite now writes an HTML report: an index across all courses,
            a page per course, and per-frame plots of the midline the solver
            produced against the centerline it should have produced. Clicking
            from a failing number to the picture of that specific frame is the
            whole point — the plots are where the hairpin and parallel-track
            failures became obvious rather than theoretical.
          </p>
        </Step>

        <figure className="mt-8">
          <Image
            src={dlnEvalSuite}
            // line art: lossy re-encoding rings around thin strokes and text
            unoptimized
            alt="The planner_eval suite report: overall mean score, pass and fail counts, failure mode breakdown, and a table of cases sorted by score"
            className="h-auto w-full border border-line bg-white"
          />
          <figcaption className="mt-3 text-sm text-muted">
            The suite report. Every case sorted worst first, with its own
            failure mode named &mdash; lateral blowup, reach-short, direction,
            no-output &mdash; so the question stops being &ldquo;is it
            good&rdquo; and becomes &ldquo;which geometry is it bad at, and
            how.&rdquo;
          </figcaption>
        </figure>

        <Step label="Runtime">
          <p>
            Running the full corpus took ten minutes, most of it spent
            regenerating fixtures that had not changed and starting the solver
            process once per frame. Caching the first and batching the second
            brought it down enough that running the suite is no longer a
            decision you think about.
          </p>
        </Step>

        <Result>
          The planner now has a corpus of generated courses with known
          centerlines, scored per frame, with a report that points at the
          frame that broke. The failures from the track test are reproducible
          on demand instead of waiting for the next time the car runs.
        </Result>
      </Chapter>


      <Chapter
        id="tuning"
        number="05"
        context="Project two · The first real use of the harness"
        title="The Limits of Tuning"
      >
        <Step label="The Question">
          <p>
            Once the harness worked, the obvious thing to ask was how much of
            the planner&rsquo;s remaining failure was simply bad parameters.
            That is a question you can only ask if you can score a
            configuration, which I now could.
          </p>
        </Step>

        <Step label="The Search">
          <p>
            I gave it a seven-hour budget overnight, with twenty-one of the
            solver&rsquo;s parameters in play. Three stages: one at a time from
            the committed configuration, which is the only stage whose numbers
            mean anything in isolation; coordinate descent from the best of
            those; then random restarts, each descended, for whatever budget
            was left. The log was keyed and resumable so no configuration was
            ever paid for twice.
          </p>
          <p>
            It ran in process rather than through the command line, because the
            ground truth does not depend on any parameter being searched and so
            can be built once and reused. That took a configuration from 25.6
            seconds to 8.9. I checked the in-process path reproduced the real
            scorer exactly before trusting a single number from it. In total,
            3,191 configurations against 3,195 fixtures across twenty designs.
          </p>
        </Step>

        <Step label="What It Found">
          <p>
            The best configuration moved the corpus from 0.579 to 0.693 and cut
            failures from 832 to 362. The interesting part is not that number.
            It is that <strong>six of the ten changed values make the score
            worse when you apply them alone</strong>. Setting the path-angle
            weight to 40 by itself scores 0.256 against a baseline of 0.579.
            Raising the gate-cost ceiling by itself scores 0.450. Together with
            the other eight they reach 0.693.
          </p>
          <p>
            My committed configuration was a local optimum in every single
            coordinate direction. No amount of changing one parameter and
            re-running could have found this, which is presumably why nobody
            had.
          </p>
          <p>
            The mechanism is a scale coupling, and it is a design flaw rather
            than a discovery. The gate-cost ceiling caps a quality score, and
            two of the weights are terms that score is made of. Raise the
            weights and every gate&rsquo;s score inflates until the ceiling
            chokes the chain; raise the ceiling on its own and nothing
            improves. Neither move pays unless the other comes with it, and
            nothing in the configuration file says so.
          </p>
        </Step>

        <Step label="Why the Configuration Did Not Matter">
          <p>
            The tuned parameters did not hold up outside the corpus, and they
            are not what the car runs. Twenty synthetic designs is a narrow
            world, and a search that saw three thousand configurations will
            find whatever that world rewards.
          </p>
          <p>
            The durable result was the ceiling, not the configuration. Three
            and a half hours of random restarts never beat what the first
            descent found in its first hour. Two further descents from
            different starting points returned +0.0026 and nothing at all. And
            one case &mdash; a parallel section with unequal widths on either
            side &mdash; moved from 0.356 to 0.370 across all 3,191
            configurations and stayed the worst case in the corpus by a wide
            margin.
          </p>
          <p>
            A failure that no configuration touches is not a tuning failure.
          </p>
        </Step>

        <Result>
          The search did not give me a better planner. It told me that
          parameters were no longer where the improvement lived, and that is
          what justified{" "}
          <Link
            href="/projects/fsae/recursive-delaunay"
            className="text-accent underline-offset-4 hover:underline"
          >
            changing the algorithm
          </Link>{" "}
          instead of continuing to turn knobs.
        </Result>
      </Chapter>

      <section className="mt-20 border-t border-line pt-10">
        <h2 className="font-serif text-2xl text-ink">Status</h2>
        <div className="mt-4 space-y-4 text-[17px] leading-relaxed text-ink/90">
          <p>
            The designer and the harness are both in use. The corpus is twenty
            designs and about 3,200 fixtures, and it covers the geometry that
            broke the planner at track: hairpins across a range of radii,
            parallel sections, chicanes, width transitions, pinches. I am no
            longer the only person adding designs to it, which was the point.
          </p>
          <p>
            Two bugs I had written up here as open are now closed. Cone color
            reaches the solver through the fixtures, so the color path is
            tested rather than assumed. And the ground truth was being
            truncated a few meters short of where the planner was allowed to
            look, which marked good frames as failures and whole cases as
            unjudgeable; it now extends through the planner&rsquo;s full
            search region wherever the true course is ahead of the car.
          </p>
          <p>
            What the harness cannot tell me is anything about real cone noise,
            real perception dropouts, or a real track. Twenty synthetic designs
            is a narrow world. The next check is a recorded run from the car,
            not another sweep.
          </p>
        </div>
      </section>
    </article>
  );
}
