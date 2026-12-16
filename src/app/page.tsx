import Image from "next/image";
import Link from "next/link";
import {
  brick18Layout,
  fsaeCar,
  ftcPits,
  headshot,
  sabacc,
  sailboatWater,
} from "@/content/images";
import { Timeline } from "@/components/Timeline";
import { coursework, site, skills } from "@/content/site";

const contacts = [
  { href: site.links.resume, label: "Resume" },
  { href: site.links.email, label: "Email" },
  { href: site.links.linkedin, label: "LinkedIn", external: true },
  { href: site.links.github, label: "GitHub", external: true },
  { href: site.links.gitlab, label: "GitLab", external: true },
];

export default function Home() {
  return (
    <div>
      <section className="mx-auto max-w-5xl px-5 pt-16 pb-12 sm:pt-24">
        <div className="flex flex-col-reverse items-start gap-6 sm:flex-row sm:justify-between sm:gap-8">
          <div className="min-w-0 max-w-2xl">
            <p className="text-sm text-muted">{site.role}</p>
            <h1 className="mt-3 font-serif text-5xl leading-[1.1] tracking-tight text-ink sm:text-6xl">
              {site.name}
            </h1>
            <p className="mt-5 text-lg text-ink/90">{site.interests}</p>
            <p className="mt-6 text-[17px] leading-relaxed text-muted">
              {site.proof}
            </p>
          </div>
          <Image
            src={headshot}
            alt="Portrait of Samuel Anes"
            width={900}
            height={900}
            priority
            className="h-32 w-32 shrink-0 rounded-full object-cover sm:h-44 sm:w-44 lg:h-56 lg:w-56"
          />
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          {contacts.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-full border border-line px-4 py-2 text-sm text-ink hover:border-ink"
              {...(item.external
                ? { target: "_blank", rel: "noreferrer" }
                : {})}
            >
              {item.label}
            </a>
          ))}
        </div>
        <p className="mt-6 text-sm">
          <a href={site.links.email} className="text-accent hover:underline">
            {site.email}
          </a>
        </p>

        <div className="mt-10">
          <p className="max-w-2xl leading-relaxed text-muted">
            Carnegie Mellon University, B.S. Electrical and Computer
            Engineering, Graduating May 2030.
          </p>
          <div className="mt-5 max-w-2xl">
            <p className="text-xs uppercase tracking-[0.14em] text-muted">
              Relevant Coursework
            </p>
            <ul className="mt-2 flex flex-wrap gap-x-2 gap-y-1 text-sm text-muted">
              {coursework.map((course, i) => (
                <li key={course} className="whitespace-nowrap">
                  {course}
                  {i < coursework.length - 1 ? (
                    <span aria-hidden className="pl-2 text-line">
                      ·
                    </span>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="text-xs uppercase tracking-[0.14em] text-muted">
                Programming
              </p>
              <p className="mt-2 text-sm leading-relaxed">
                {skills.programming.join(" · ")}
              </p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.14em] text-muted">
                Software &amp; Tools
              </p>
              <p className="mt-2 text-sm leading-relaxed">
                {skills.tools.join(" · ")}
              </p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.14em] text-muted">
                Hardware
              </p>
              <p className="mt-2 text-sm leading-relaxed">
                {skills.hardware.join(" · ")}
              </p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.14em] text-muted">
                Extracurriculars
              </p>
              <p className="mt-2 text-sm leading-relaxed">
                {skills.extracurriculars.join(" · ")}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="projects" className="mx-auto max-w-5xl scroll-mt-16 px-5 pb-16">
        <h2 className="mb-8 font-serif text-3xl text-ink sm:text-4xl">
          Engineering Experience
        </h2>

        <Timeline className="mb-14" />

        {/* The two current projects, given equal billing: taller images and
            larger headings than the grid below so the pair reads as featured. */}
        <div className="grid gap-10 md:grid-cols-2">
          <Link href="/projects/fsae" className="group flex flex-col">
            <figure className="overflow-hidden border border-line bg-card">
              <Image
                src={fsaeCar}
                alt="Carnegie Mellon Formula SAE Electric car 46 on track in driverless configuration"
                priority
                className="h-72 w-full object-cover object-[center_62%] sm:h-96"
              />
            </figure>
            <p className="mt-5 text-xs uppercase tracking-[0.14em] text-accent">
              Driverless Controls and Path Planning
            </p>
            <h3 className="mt-2 font-serif text-3xl text-ink group-hover:underline">
              Carnegie Mellon Racing
            </h3>
            <p className="mt-2 flex-1 text-[15px] leading-relaxed text-muted">
              One-pedal regenerative braking, the vehicle dynamics work behind
              it, and robust Delaunay edge selection for the driverless path
              planner. Three write-ups.
            </p>
            <span className="mt-3 inline-block text-sm text-accent underline underline-offset-4">
              See the work
            </span>
          </Link>

          <Link href="/projects/brick18" className="group flex flex-col">
            <figure className="overflow-hidden border border-line bg-card">
              <Image
                src={brick18Layout}
                alt="Altium layout view of the Brick18 toolhead controller board, all layers visible"
                priority
                // line art: lossy re-encoding rings around thin strokes and text
                unoptimized
                className="h-72 w-full object-cover object-center sm:h-96"
              />
            </figure>
            <p className="mt-5 text-xs uppercase tracking-[0.14em] text-accent">
              Toolhead Mechanics and Electronics
            </p>
            <h3 className="mt-2 font-serif text-3xl text-ink group-hover:underline">
              Brick18
            </h3>
            <p className="mt-2 flex-1 text-[15px] leading-relaxed text-muted">
              A robot that builds the LEGO model you design, for CMU&rsquo;s
              Build18 festival. The gripper that has to let go of a brick
              without pulling it back off, and my first PCB, which drives it.
              Two write-ups.
            </p>
            <span className="mt-3 inline-block text-sm text-accent underline underline-offset-4">
              See the work
            </span>
          </Link>
        </div>

        <div className="mt-14 grid gap-10 md:grid-cols-2">
          <Link href="/projects/ftc" className="group">
            <div className="overflow-hidden border border-line bg-card">
              <Image
                src={ftcPits}
                alt="Samuel Anes working on FTC Team 2845 robot in the pits"
                width={1438}
                height={1800}
                className="h-72 w-full object-cover object-center"
              />
            </div>
            <h3 className="mt-4 font-serif text-2xl text-ink">
              FIRST Tech Challenge Robotics
            </h3>
            <p className="mt-2 text-[15px] leading-relaxed text-muted">
              Parallel computing, odometry + IMU + computer vision sensor fusion, CAD turret design, and a
              data-driven game element launcher. Three-time winning alliance · 1st Place Inspire
              Award, 2026.
            </p>
            <span className="mt-3 inline-block text-sm text-accent underline underline-offset-4">
              See the work
            </span>
          </Link>

          <Link href="/projects/sabacc" className="group">
            <div className="overflow-hidden border border-line bg-card">
              <Image
                src={sabacc}
                alt="Sabacc multiplayer table with players seated around a live game"
                width={930}
                height={610}
                className="h-72 w-full object-cover object-center"
              />
            </div>
            <h3 className="mt-4 font-serif text-2xl text-ink">
              Sabacc Multiplayer Web Application
            </h3>
            <p className="mt-2 text-[15px] leading-relaxed text-muted">
              Founded and led a global project development team. Object-oriented backend,
              SQLite ↔ Postgres migrations, still actively serving users.
            </p>
            <span className="mt-3 inline-block text-sm text-accent underline underline-offset-4">
              See the work
            </span>
          </Link>
        </div>

        <Link
          href="/projects/embedded"
          className="group mt-14 grid items-center gap-6 border-t border-line pt-10 md:grid-cols-2 md:gap-10"
        >
          <div className="overflow-hidden border border-line bg-card">
            <Image
              src={sailboatWater}
              alt="Arduino remote-control catamaran sailboat on the water"
              className="h-72 w-full object-cover object-[center_70%]"
            />
          </div>
          <div>
            <h3 className="font-serif text-2xl text-ink">Embedded Projects</h3>
            <p className="mt-2 text-[15px] leading-relaxed text-muted">
              A remote-control sailboat with XBee radios and a hand-soldered
              adapter board, and two generations of a speedcubing timer, from
              an ultrasonic sensor to calibrated capacitive touch pads.
            </p>
            <span className="mt-3 inline-block text-sm text-accent underline underline-offset-4">
              See the work
            </span>
          </div>
        </Link>
      </section>
    </div>
  );
}
