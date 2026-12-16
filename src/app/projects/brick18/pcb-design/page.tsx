import type { Metadata } from "next";
import Image from "next/image";
import { ProjectHeader } from "@/components/ProjectHeader";
import {
  brick18Board3d,
  brick18Layout,
  brick18BoardBottom,
  brick18BoardTop,
  brick18Schematic,
} from "@/content/images";
import { pageMetadata } from "@/content/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Brick18 Toolhead Controller Board",
  description:
    "My first PCB: a custom STM32 toolhead controller for Brick18, designed in Altium before the team had chosen a gripper, so it drives a solenoid, a servo and a linear actuator — and survives its own microcontroller failing.",
  image: brick18BoardTop,
  path: "/projects/brick18/pcb-design",
});

const specs: [string, string][] = [
  ["Size", "62.25 × 50.25 mm, 4 × M3 mounting holes"],
  ["Stack-up", "2 layers, 1 oz copper, 1.6 mm FR-4, lead-free HASL"],
  ["Microcontroller", "STM32G431CBT6 — Arm Cortex-M4, 170 MHz, LQFP-48"],
  ["Host link", "USB-C, USB 2.0 full speed, with ESD protection"],
  [
    "Assembly",
    "JLCPCB economic PCBA — 50 SMD parts placed by machine, headers and electrolytics by hand",
  ],
  ["Cost", "About $57 before shipping for 5 bare boards and 2 assembled"],
];

export default function PcbDesignPage() {
  return (
    <article className="mx-auto max-w-3xl px-5 py-16">
      <ProjectHeader
        kicker="Brick18 · Toolhead electronics"
        title="Toolhead Controller Board"
        outcome="The board that lives on Brick18's toolhead and drives the gripper. It is my first PCB, and it had to be designed before the team had decided what the gripper would be — with no time to order a second revision once Build Week starts."
        meta="Nov–Dec 2026 · Carnegie Mellon University · Board design"
        stack="Altium Designer · STM32G431 · JLCPCB PCBA"
        status="Designed · Not yet ordered"
        links={[{ href: "/projects/brick18", label: "← Brick18" }]}
      />

      <figure className="mt-10">
        <Image
          src={brick18BoardTop}
          quality={95}
          alt="Top-side render of the Brick18 toolhead controller board, generated from the manufacturing files, showing the power, servo, solenoid and actuator connectors along the top edge"
          priority
          className="h-auto w-full border border-line bg-white"
        />
        <figcaption className="mt-3 text-sm text-muted">
          The top of the board, rendered from the Gerber and drill files that go
          to the fab rather than from the CAD — so this is what the manufacturer
          will actually read. The connector row along the edge runs power in,
          then the three outputs: servo, solenoid, actuator.
        </figcaption>
      </figure>

      <section className="mt-12 space-y-4 text-[17px] leading-relaxed text-ink/90">
        <h2 className="font-serif text-2xl text-ink">
          Designing for a Decision Not Yet Made
        </h2>
        <p>
          When I started the board, the team had not settled on a gripper. A
          solenoid was the leading idea, but a micro servo and an Actuonix PQ12
          linear actuator were both still live, and each wants a completely
          different driver: a solenoid needs a low-side switch that can take the
          inductive kickback, the PQ12 needs an H-bridge with current sensing,
          and a servo needs a timed pulse on a clean 5 V supply.
        </p>
        <p>
          Normally you wait, or you spin a second revision. Neither was
          available. Build Week is five days, and a board ordered during it
          arrives after the demo. So the board had to be right for whichever
          gripper won, which meant it had to be right for all three.
        </p>
        <p>
          That is what the top edge of the board is: three output connectors
          side by side. <span className="text-ink">S_Out</span> is the solenoid,
          driven by an AO3400A logic-level MOSFET on a timer PWM pin with an
          SS34 flyback diode across it, so it can do hit-and-hold — full power
          to pull the plunger in, then a low duty cycle to hold it without
          cooking the coil. <span className="text-ink">Act_Out</span> is a TI
          DRV8874 H-bridge for the linear actuator, with current sense into an
          ADC pin, fault reporting, and a limit-switch input on the same
          connector. <span className="text-ink">MServo</span> is a standard
          3-pin servo header, fed from a separate 5 V supply so a stalling servo
          cannot drag down the logic rail.
        </p>
        <p>
          Carrying all three costs board area and a few dollars of parts. It
          buys the thing that actually mattered: the gripper decision stopped
          being able to block the electronics.
        </p>
      </section>

      <section className="mt-12 space-y-4 text-[17px] leading-relaxed text-ink/90">
        <h2 className="font-serif text-2xl text-ink">
          Hedging Against My Own Board
        </h2>
        <p>
          The same reasoning applies one level down. If the gripper decision
          could sink the project, so could the microcontroller — this is my
          first PCB, and an STM32 section that does not come up is a plausible
          failure during a five-day build.
        </p>
        <p>
          So there is a 2×4 header next to the drivers labelled{" "}
          <span className="text-ink">Takeover</span>. It breaks out the control
          lines for the MOSFET and the H-bridge directly, so if the STM32 side
          of the board never works, the power electronics are still usable from
          an external microcontroller. The expensive, hard-to-rebuild part of
          the board — the drivers, the connectors, the current paths — survives
          the failure of the part most likely to fail.
        </p>
      </section>

      <figure className="mt-10">
        <Image
          src={brick18Board3d}
          quality={95}
          alt="Altium 3D view of the assembled board showing the USB-C connector, STM32 in the centre, reset button, and the Takeover and GPIO headers"
          className="h-auto w-full border border-line bg-white"
        />
        <figcaption className="mt-3 text-sm text-muted">
          The 3D view from Altium with components fitted. The STM32 sits in the
          middle, rotated so its USB pins face the connector on the left edge.
        </figcaption>
      </figure>

      <section className="mt-12 space-y-4 text-[17px] leading-relaxed text-ink/90">
        <h2 className="font-serif text-2xl text-ink">What Is On the Board</h2>
        <div className="not-prose overflow-hidden border border-line">
          <table className="w-full text-left text-sm">
            <tbody>
              {specs.map(([k, v], i) => (
                <tr
                  key={k}
                  className={i > 0 ? "border-t border-line" : undefined}
                >
                  <th
                    scope="row"
                    className="w-40 bg-card px-4 py-3 align-top font-normal text-muted"
                  >
                    {k}
                  </th>
                  <td className="px-4 py-3 align-top text-ink/90">{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          Power comes in on a 3-pin connector — 12 V, a separate 5 V servo
          supply, and ground — from external buck converters. The on-board 5 V
          rail is diode-ORed from USB VBUS and the servo supply through SS34
          Schottkys, so the logic runs whether the board is plugged into a
          laptop, powered from the robot, or both. An AMS1117-3.3 makes the
          3.3 V logic rail, and there are power LEDs for all three voltages so a
          dead rail is visible without a meter.
        </p>
        <p>
          The STM32 has full decoupling and a filtered analog supply — a ferrite
          bead and caps on VDDA — plus a reset button and a BOOT0 pull-down. USB
          is an HRO TYPE-C-31-M-12 connector with a USBLC6-2P6 ESD part sitting
          right behind it, 5.1 kΩ CC resistors so any USB-C host will supply
          5 V, and the D+/D− lines routed as a differential pair. A 2×12 header
          brings out spare GPIO, I2C and UART; a 6-pin SWD footprint is left
          unfitted; and a divider puts the 12 V rail on an ADC pin so the
          firmware can tell whether the robot supply is actually present.
        </p>
      </section>

      <figure className="mt-10">
        <Image
          src={brick18Schematic}
          // line art: any lossy re-encode rings around the traces
          unoptimized
          alt="The full schematic sheet: the DRV8874 H-bridge and solenoid MOSFET at upper left, the STM32G431 and its decoupling in the centre, the USB-C connector and ESD protection at lower left, and the 3.3 V regulator at lower right"
          className="h-auto w-full border border-line bg-white"
        />
        <figcaption className="mt-3 text-sm text-muted">
          The whole design on one sheet — drivers at the left, the
          microcontroller in the middle, USB and power along the bottom.
        </figcaption>
      </figure>

      <section className="mt-12 space-y-4 text-[17px] leading-relaxed text-ink/90">
        <h2 className="font-serif text-2xl text-ink">Problems Worth Keeping</h2>
        <p>
          <span className="text-ink">
            The first USB-C connector could not be routed.
          </span>{" "}
          Its pin layout made it impossible to reach both D+ pads and both D−
          pads on two layers, even with the smallest vias I was allowed. I had
          been treating the connector as fixed and the routing as the problem.
          It was the other way around: I switched to the HRO TYPE-C-31-M-12,
          whose pad arrangement opens a path, and rotated the whole STM32 so its
          USB pins face the connector, which kept the differential pair short as
          a side effect.
        </p>
        <p>
          <span className="text-ink">A footprint that did not match the part.</span>{" "}
          My Schottky diode footprint was for the larger SMC package, but the
          part JLCPCB actually stocks is SMA. Assembly would have placed a small
          part on big pads. Altium never complained, because the footprint was
          internally consistent — I only found it by checking the exported
          manufacturing files against what the fab would actually build, and
          then moved the pads to fit.
        </p>
        <p>
          <span className="text-ink">
            Altium&rsquo;s query language does not bind the way I assumed.
          </span>{" "}
          I wrote a custom clearance rule to keep copper away from the mounting
          holes and it matched zero objects, silently. The cause was operator
          precedence — <code className="text-sm">And</code> binds tighter than{" "}
          <code className="text-sm">&gt;</code>, so my expression parsed into
          something that could never be true. A rule that matches nothing looks
          exactly like a rule that passes.
        </p>
        <p>
          <span className="text-ink">Keeping it affordable.</span> I chose
          JLCPCB &ldquo;basic&rdquo; library parts wherever I could, which left
          only five &ldquo;extended&rdquo; parts carrying a per-part fee, and
          kept everything machine-placed to one side with the through-hole parts
          hand-soldered. A quantity mistake at checkout — five assembled boards
          instead of two — briefly put assembly at $84; correcting it brought it
          to $50.
        </p>
      </section>

      <figure className="mt-10">
        <Image
          src={brick18Layout}
          // line art: any lossy re-encode rings around the traces
          unoptimized
          alt="Altium layout view with all layers visible: red top-copper traces, blue bottom-copper pour, yellow silkscreen including the QR code and the designer credit, and the board outline"
          className="h-auto w-full border border-line bg-white"
        />
        <figcaption className="mt-3 text-sm text-muted">
          Every layer at once, viewed from the top: red is top copper, blue the
          bottom-side ground pour, yellow the silkscreen. The logo, the credit
          line and the QR code read backwards because they are on the bottom
          and you are looking through the board at them.
        </figcaption>
      </figure>

      <figure className="mt-10">
        <Image
          src={brick18BoardBottom}
          quality={95}
          alt="Bottom-side render of the board seen from below: a solid ground pour, the Brick18 logo drawn as a LEGO brick, the credit line reading Designed by Samuel Anes, and a QR code"
          className="h-auto w-full border border-line bg-white"
        />
        <figcaption className="mt-3 text-sm text-muted">
          The bottom is a solid ground pour with stitching vias, which left the
          silkscreen free for the Brick18 logo, a credit line, and a QR code
          pointing back at this project — the same artwork that reads backwards
          in the layout view above.
        </figcaption>
      </figure>

      <section className="mt-12 space-y-4 text-[17px] leading-relaxed text-ink/90">
        <h2 className="font-serif text-2xl text-ink">Where It Stands</h2>
        <p>
          The design is finished and the manufacturing files pass my checks. The
          boards are not ordered yet, which means nothing here has been powered
          on: no bring-up, no firmware, no measurements. Everything above is a
          design decision and its reasoning, not a tested result.
        </p>
        <p>
          Next is ordering, then hand-soldering the headers and electrolytics,
          then bring-up in order — power rails first, then USB enumeration, then
          firmware — before any of it meets the gantry.
        </p>
      </section>
    </article>
  );
}
