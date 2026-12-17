import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ProjectHeader } from "@/components/ProjectHeader";
import { Chapter, Result, Step } from "@/components/Story";
import { dlnRecChainsGrid, dlnRecTrack } from "@/content/images";
import { pageMetadata } from "@/content/metadata";
import { site } from "@/content/site";

export const metadata: Metadata = pageMetadata({
  title: "Recursive Delaunay",
  description:
    "The path planner's most common failure was never considering the right path at all. Instead of tuning the score that ranks gates, I made the solver branch over its opening moves and judge each one by the chain it leads to.",
  image: dlnRecTrack,
  path: "/projects/fsae/recursive-delaunay",
});

const pipeline = [
  {
    name: "Cones",
    role: "What perception hands the planner",
    detail: "Positions only. No map, no memory of the frame before.",
  },
  {
    name: "Edges",
    role: "Triangulate; every edge is a candidate gate",
    detail: "Edge cost: width, which side the cones fell, squareness, turn required",
  },
  {
    name: "Chains",
    role: "Branch over the opening gates, complete each prefix greedily",
    detail: "Up to 125 whole chains per frame",
  },
  {
    name: "Comparison",
    role: "Score each completed chain as a whole",
    detail: "Chain cost: mean gate quality, gate count, ground covered, smoothness",
  },
  {
    name: "Midline",
    role: "The cheapest chain wins",
    detail: "Published to the controller",
  },
];

const depths = [
  ["Greedy (depth 0)", "0.4302", "1950", "1438", "190", "1.0", "39.4 s"],
  ["Depth 1", "0.4882", "2202", "1273", "110", "4.6", "43.2 s"],
  ["Depth 2", "0.4966", "2221", "1221", "125", "18.5", "48.3 s"],
  ["Depth 3 (shipped)", "0.4919", "2159", "1215", "138", "63.4", "64.6 s"],
];

const designs = [
  ["narrow_pinch", "0.468", "0.776", "+0.308"],
  ["parallel_unequal_width", "0.378", "0.588", "+0.209"],
  ["narrowing_hairpin_90_90d", "0.336", "0.528", "+0.192"],
  ["parallel_gap_5m", "0.404", "0.594", "+0.190"],
  ["max_straight_80m", "0.406", "0.557", "+0.151"],
  ["hairpin_270", "0.341", "0.488", "+0.147"],
];

export default function RecursiveDelaunayPage() {
  return (
    <article className="mx-auto max-w-3xl px-5 py-10 sm:py-16">
      <ProjectHeader
        kicker="Carnegie Mellon Racing · Driverless Path Planning"
        title="Recursive Delaunay"
        outcome="The planner's most common failure was not choosing the wrong path. It was never considering the right one. I had been trying to fix that by tuning the score that ranks individual gates, which turned out not to be something you can tune your way out of. So instead the solver searches harder: it branches over its opening moves and judges each one by the chain it leads to."
        status="Implemented · Nov 2026"
        meta="Nov 2026 · Pittsburgh, PA · Delaunay Edge Selection Lead"
        stack="C++ · ROS 2 Humble · Linux · Docker"
        links={[
          {
            href: "/projects/fsae/delaunay-v0",
            label: "← The planner this rebuilds",
          },
          {
            href: "/projects/fsae/delaunay-tests",
            label: "The harness that measured it",
          },
        ]}
      />

      <section className="mt-12 space-y-4 text-[17px] leading-relaxed text-ink/90">
        <p>
          The car sees the track as a scatter of cones. The planner triangulates
          them, treats each edge as a candidate <strong>gate</strong> — a pair
          of cones it could drive between — and chains gates together, taking
          their midpoints as the line to drive. Every edge is scored on how
          plausible it looks: how close its width is to the gate before it,
          whether both cones fell on the same side of the car, how square it
          sits across the chain&rsquo;s heading, how hard the midline would have
          to turn to pass through it.
        </p>
        <p>
          All of that scoring answers one question — which of these gates looks
          best right now. It turns out that is the wrong question.
        </p>
      </section>

      <figure className="mt-10">
        <div className="flex flex-col gap-2 sm:flex-row">
          {pipeline.map((box, i) => (
            <div
              key={box.name}
              className="flex flex-col gap-2 sm:flex-1 sm:flex-row"
            >
              {i > 0 ? (
                <span aria-hidden className="self-center text-accent">
                  <span className="sm:hidden">↓</span>
                  <span className="hidden sm:inline">→</span>
                </span>
              ) : null}
              <div className="flex-1 border border-line bg-card p-3">
                <p className="font-serif text-base text-ink">{box.name}</p>
                <p className="mt-1 text-[13px] leading-snug text-ink/90">
                  {box.role}
                </p>
                <p className="mt-2 text-[11px] leading-relaxed text-muted">
                  {box.detail}
                </p>
              </div>
            </div>
          ))}
        </div>
        <figcaption className="mt-3 text-sm text-muted">
          The planner in five steps, with a scoring function at two of them.
          Everything on this page is a change to the third: the old version
          picked one gate at a time and never built a second chain, so the
          fourth step had nothing to choose between.
        </figcaption>
      </figure>

      <Chapter
        id="greedy"
        number="01"
        context="The problem · Locally optimal, globally wrong"
        title="The Cheapest Opening Leads Nowhere"
      >
        <Step label="How Greedy Chaining Breaks">
          <p>
            The original chain builder took the single best-scoring legal gate
            at each step and moved on. That fails in a specific and predictable
            way: <strong>the cheapest first gate is often the one that strands
            the chain.</strong>
          </p>
          <p>
            On a hairpin, the narrowest, squarest-looking pair of cones is
            frequently a pair across the <em>apex</em> rather than across the
            corridor. Taking it costs nothing at step zero and leaves nothing
            plausible to continue with at step one. The same thing happens at a
            pinch, where the tightest gate is a false one between two
            converging track edges.
          </p>
          <p>
            A greedy planner cannot notice, because the information that the
            choice was wrong does not exist until two gates later. What comes
            out is short chains, chains that reverse back into the track, and a
            midline that stops well before the cones do.
          </p>
        </Step>

        <Step label="Why Not Just Tune It">
          <p>
            My first instinct was to fix the edge score so that false gates
            rank lower. I spent a long time on that, including{" "}
            <Link
              href="/projects/fsae/delaunay-tests#tuning"
              className="text-accent underline-offset-4 hover:underline"
            >
              an overnight search of three thousand configurations
            </Link>
            , and the honest conclusion was that no setting of those weights
            makes the right gate win every time. A score that separates true
            gates from false ones at a hairpin misranks them somewhere else.
          </p>
          <p>
            So I stopped trying to be right on the first guess and made the
            solver try more than one.
          </p>
        </Step>
      </Chapter>

      <Chapter
        id="search"
        number="02"
        context="The approach · Bounded recursive prefix search"
        title="Branch, Then Judge the Whole Chain"
      >
        <Step label="The Shape of the Search">
          <p>
            Rather than committing one gate at a time, the solver branches over
            its first few gates and judges each opening by the chain it leads
            to. Two parameters bound it: how many opening gates to branch at,
            which ships at three, and how many top-ranked legal gates to try at
            each of those steps, which ships at five.
          </p>
          <p>
            Below the depth limit every state expands into up to five children.
            At the limit, each surviving prefix is completed greedily into a
            full chain. Three levels of five bounds the whole thing at 125
            completed rollouts per frame, and that bound comes from the
            parameters rather than from how many cones happen to be in view.
          </p>
          <p>
            Prefixes that dead-ended early still compete. A chain that ran out
            of continuations after four gates is a real candidate, just usually
            a bad one, and letting it lose on its merits is cheaper than
            special-casing it.
          </p>
        </Step>

        <figure className="mt-8">
          <Image
            src={dlnRecChainsGrid}
            alt="A grid of candidate chains for one frame: the first-edge decision across 37 candidates, then completed chains ordered by cost with the selected one in green"
            className="h-auto w-full border border-line bg-white"
          />
          <figcaption className="mt-3 text-sm text-muted">
            One frame on a tapering S-curve, drawn by the harness. Top left is
            the first-edge decision &mdash; 37 candidate opening gates, with
            the one the search committed to picked out in green. The other
            eight panels are completed chains, ordered by cost; 97 were
            generated for this frame. The chosen chain follows the curve and
            the rejected ones leave it. The ordering also shows what cost is{" "}
            <em>not</em>: chains one and two both cover 17.5 m over eight gates
            yet cost 7.5 and 8.9, and chain eight covers more ground than
            either of them at 19.3 m while costing three times the winner.
          </figcaption>
        </figure>

        <Step label="Scoring a Chain Rather Than a Gate">
          <p>
            Each completed chain is scored as a whole, on four things: the mean
            quality of its gates, how many gates it has, how much ground it
            failed to cover, and how smooth it is — the mean squared excess
            over a fifteen degree turn, segment to segment.
          </p>
          <p>
            Keeping the <em>mean</em> gate score separate from the gate{" "}
            <em>count</em> is deliberate. Summing them conflates &ldquo;a few
            excellent gates&rdquo; with &ldquo;many mediocre ones,&rdquo; and
            those should be separate preferences that trade off explicitly.
            Smoothness is applied only at the final comparison, never to rank
            gates inside the search, so it can be tuned without destabilising
            everything underneath it.
          </p>
        </Step>

        <Step label="Keeping the Comparison Honest">
          <p>
            Setting the branch depth to zero reproduces the original greedy
            chain exactly. That mattered more than it sounds: it means the
            before-and-after below is one binary with one flag changed, not two
            different programs measured against each other and hoped to be
            comparable.
          </p>
          <p>
            Each branch owns its own geometry — heading axis, reference point,
            consumed cones — by value, so there is no undo logic and no state
            leaking between siblings. Base edge scores are cached per heading
            context within a frame, since many branches arrive at the same
            orientation; the cache is worth about 4% of corpus runtime and
            produces bit-identical results with it switched off, which is the
            only way to know a cache is safe.
          </p>
        </Step>
      </Chapter>

      <Chapter
        id="seeing"
        number="03"
        context="What made it possible"
        title="Seeing the Search"
      >
        <Step label="The Enabling Change">
          <p>
            None of this was tractable until I could see it. Every rollout the
            search performs is retained and exposed, so the{" "}
            <Link
              href="/projects/fsae/delaunay-tests"
              className="text-accent underline-offset-4 hover:underline"
            >
              test harness
            </Link>{" "}
            can draw the chains that lost alongside the one that won. Before
            that, a search I could not see was guesswork — I could tell a frame
            had scored badly, but not whether the right chain had been
            considered and rejected, or never generated at all. Those two
            failures need completely different fixes.
          </p>
        </Step>
      </Chapter>

      <figure className="mt-8">
        <div className="grid gap-6 sm:grid-cols-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/dln-rec-chain-win.svg"
            alt="The chain the search selected on a narrowing hairpin, covering the full 11.2 metres of available track"
            className="h-auto w-full border border-line bg-white"
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/dln-rec-chain-lose.svg"
            alt="A rejected candidate chain that runs off the corridor while nominally reaching further"
            className="h-auto w-full border border-line bg-white"
          />
        </div>
        <figcaption className="mt-3 text-sm text-muted">
          Two of the five chains considered for one frame on a narrowing 90°
          hairpin. Left is the one the search chose, at a cost of 42.9,
          covering 11.2 m — exactly the track that was available — with a mean
          lateral error of one centimetre. Right is the third-ranked candidate,
          which nominally reaches 16.7 m and costs 63.5 to do it, because the
          extra distance is spent leaving the corridor rather than following
          it. Picking on reach alone would have taken the wrong one; judging
          the chain as a whole is what rejects it.
        </figcaption>
      </figure>

      <Chapter
        id="measurement"
        number="04"
        context="Measurement · Same binary, one flag"
        title="What Searching Deeper Bought"
      >
        <Step label="The A/B">
          <p>
            Scored against the offline harness: 4,959 fixtures generated from 34
            parametric track designs, 4,071 of them judgeable. Each fixture is
            scored on mean lateral error, worst lateral error as a fraction of
            local track width, and how much of the available track the midline
            covered — combined by taking the <em>worst</em> of the three,
            because a planner that tracks the centerline beautifully for two
            metres out of ten has not done well.
          </p>
        </Step>
      </Chapter>

      <div className="mt-8 overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-y border-line text-left text-muted">
              <th className="py-2 pr-4 font-normal">Setting</th>
              <th className="py-2 pr-4 font-normal">Overall</th>
              <th className="py-2 pr-4 font-normal">Passing</th>
              <th className="py-2 pr-4 font-normal">Lateral fails</th>
              <th className="py-2 pr-4 font-normal">Direction fails</th>
              <th className="py-2 pr-4 font-normal">Rollouts</th>
              <th className="py-2 font-normal">Runtime</th>
            </tr>
          </thead>
          <tbody>
            {depths.map((r) => (
              <tr key={r[0]} className="border-b border-line/60">
                {r.map((c, i) => (
                  <td key={i} className={i === 6 ? "py-2" : "py-2 pr-4"}>
                    {c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <section className="mt-8 space-y-4 text-[17px] leading-relaxed text-ink/90">
        <p>
          Searching one gate deep instead of none is worth +0.058 overall and
          252 more passing fixtures. <strong>Direction failures — the midline
          running backwards along the track, the most unambiguously broken
          outcome — fall by 42% at depth one</strong> and never climb back to
          the greedy level. That is the hairpin-apex failure disappearing:
          given any alternative opening to compare against, the chain stops
          committing to gates that strand it.
        </p>
        <p>
          The designs that gain the most are exactly the ones built to contain
          false gates:
        </p>
      </section>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-y border-line text-left text-muted">
              <th className="py-2 pr-4 font-normal">Track design</th>
              <th className="py-2 pr-4 font-normal">Greedy</th>
              <th className="py-2 pr-4 font-normal">Depth 3</th>
              <th className="py-2 font-normal">Δ</th>
            </tr>
          </thead>
          <tbody>
            {designs.map((r) => (
              <tr key={r[0]} className="border-b border-line/60">
                <td className="py-2 pr-4 font-mono text-[13px]">{r[0]}</td>
                <td className="py-2 pr-4">{r[1]}</td>
                <td className="py-2 pr-4">{r[2]}</td>
                <td className="py-2 text-accent">{r[3]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <section className="mt-6 text-[17px] leading-relaxed text-ink/90">
        <p>
          The second row is the one I care about most.{" "}
          <span className="font-mono text-[14px]">parallel_unequal_width</span>{" "}
          is the case that did not move across any of the three thousand
          configurations the parameter search tried — it went from 0.356 to
          0.370 and stayed the worst case in the corpus. Changing the algorithm
          moved it +0.209. That is the clearest evidence I have that the earlier
          conclusion was right: it was never a tuning problem.
        </p>
      </section>

      <Chapter
        id="revealed"
        number="05"
        context="What the measurement revealed"
        title="The Bottleneck Moved"
      >
        <Step label="The Shipped Depth Is Past the Optimum">
          <p>
            Depth two scores higher than depth three — 0.4966 against 0.4919 —
            while evaluating a third as many rollouts. More search is not
            monotonically better, and the version that ships is not the best one
            measured. That is worth fixing and worth stating.
          </p>
        </Step>

        <Step label="The Search Does What It Claims">
          <p>
            Because greedy completion always takes the top-ranked candidate, a
            depth <em>N+1</em> search explores a strict superset of what depth{" "}
            <em>N</em> explores, which predicts the deeper search can never
            return a more expensive chain. Across 4,720 frames, depth three
            found a strictly cheaper chain than greedy on 3,099 of them, the
            same cost on 1,621, and a more expensive chain on exactly zero. The
            leaf sets nest the way the design says they should.
          </p>
        </Step>

        <Step label="But Cheaper Is Not Better">
          <p>
            Of the 2,742 judged frames where the deeper search found a cheaper
            chain, the score against ground truth improved on 40.2%, stayed the
            same on 38.3%, and{" "}
            <strong>got worse on 21.4%</strong>.
          </p>
          <p>
            One frame in five, a chain my cost function ranks as better is a
            chain the ground truth ranks as worse. The search is now finding
            options the old one never generated; what is left is that the
            function choosing between them disagrees with reality a fifth of the
            time.
          </p>
        </Step>

        <Result>
          The remaining headroom is not in searching harder. It is in the chain
          cost function, which is a much better problem to have than the one I
          started with — and it is the first version of this problem I have been
          able to measure.
        </Result>
      </Chapter>

      <section
        id="simulation"
        className="mt-20 scroll-mt-20 border-t border-line pt-10"
      >
        <h2 className="font-serif text-2xl text-ink">In Simulation</h2>
        <p className="mt-4 text-[17px] leading-relaxed text-ink/90">
          Corpus scores are a proxy. This is the planner driving a full
          autocross layout in the Formula Student Driverless Simulator with the
          recursive search on.
        </p>

        <figure className="mt-8">
          <div className="aspect-video overflow-hidden border border-line bg-ink">
            <iframe
              title="The recursive gate search planner driving in simulation"
              src={site.links.delaunayRecursiveEmbed}
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
          <figcaption className="mt-3 text-sm text-muted">
            The improvement is visible without reading a number off a chart,
            which is not something I could say about any of the parameter
            tuning.
          </figcaption>
        </figure>

        <figure className="mt-10">
          <Image
            src={dlnRecTrack}
            alt="The simulated autocross layout, drawn in the track designer: cone boundaries, centerline and start line"
            className="h-auto w-full border border-line bg-white"
          />
          <figcaption className="mt-3 text-sm text-muted">
            The course it is driving, drawn in the{" "}
            <Link
              href="/projects/fsae/delaunay-tests#designer"
              className="text-accent underline-offset-4 hover:underline"
            >
              track designer
            </Link>
            . Hairpins, parallel sections that double back within a few metres
            of each other, and changing width — the three things that broke the
            planner at a real track, in one layout.
          </figcaption>
        </figure>
      </section>

      <section
        id="track"
        className="mt-20 scroll-mt-20 border-t border-line pt-10"
      >
        <h2 className="font-serif text-2xl text-ink">At the Track</h2>
        <div className="mt-4 space-y-4 text-[17px] leading-relaxed text-ink/90">
          <p>
            On 21 November we put the recursive solver on the car, four weeks
            after the version before it{" "}
            <Link
              href="/projects/fsae/delaunay-v0#track"
              className="text-accent underline-offset-4 hover:underline"
            >
              drove straight through a hairpin
            </Link>{" "}
            on its first run. This time it completed the lap.
          </p>
        </div>

        <figure className="mt-8">
          <div className="aspect-video overflow-hidden border border-line bg-ink">
            <iframe
              title="The first full autocross lap planned by the recursive solver, 21 November 2026"
              src={site.links.delaunayTrackLapEmbed}
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
          <figcaption className="mt-3 text-sm text-muted">
            The first lap the planner completed on the car, 21 November 2026.
          </figcaption>
        </figure>

        <figure className="mt-10">
          <div className="aspect-video overflow-hidden border border-line bg-ink">
            <iframe
              title="A shorter, faster autocross segment planned by the recursive solver"
              src={site.links.delaunayTrackSegmentEmbed}
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
          <figcaption className="mt-3 text-sm text-muted">
            A shorter, faster segment from the same day of testing.
          </figcaption>
        </figure>

        <div className="mt-8 space-y-4 text-[17px] leading-relaxed text-ink/90">
          <p>
            One lap on one course is not a validation campaign. It says the
            planner holds together on real cones, with real perception feeding
            it, which is the thing no corpus score could tell me. It does not
            say the geometry that broke the old version is handled — the
            harness still reproduces those cases, and they are still the ones
            worth testing against.
          </p>
        </div>
      </section>

    </article>
  );
}
