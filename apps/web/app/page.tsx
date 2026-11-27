import Link from "next/link";
import { CalendarDays, Check } from "lucide-react";
import { LiveFormDemo } from "~/components/landing/LiveFormDemo";
import { RedirectIfSignedIn } from "~/components/landing/RedirectIfSignedIn";

const focusRing =
  "outline-none focus-visible:ring-2 focus-visible:ring-cardamom focus-visible:ring-offset-2 focus-visible:ring-offset-decoction";

const primaryButton = `inline-flex items-center justify-center rounded-xl bg-cardamom px-5 py-3 text-[15px] font-medium text-decoction transition-colors hover:bg-[#b8d18f] ${focusRing}`;

const steps = [
  {
    title: "Name it and set a closing time",
    body: "Give the form a title, an optional description, and the date and time it should stop taking answers.",
  },
  {
    title: "Add your questions",
    body: "Give each question a label, pick its field type, and add a short hint if it needs one.",
  },
  {
    title: "Share the link",
    body: "Every form gets its own public page. People can answer without making an account.",
  },
  {
    title: "Read the responses",
    body: "Open the form in your dashboard to see every answer in a table, with the time it was sent.",
  },
];

const specimenBox =
  "flex h-10 items-center rounded-lg border border-kulhad-line bg-kulhad px-3 text-[15px] text-milk";

const fieldTypes = [
  {
    name: "Text",
    use: "Short answers like a name, a city, or a team.",
    control: <div className={specimenBox}>Ananya Rao</div>,
  },
  {
    name: "Email",
    use: "For replies, receipts, and follow-ups.",
    control: <div className={specimenBox}>ananya@example.com</div>,
  },
  {
    name: "Number",
    use: "Counts, ages, quantities, ratings out of ten.",
    control: <div className={`${specimenBox} tabular-nums`}>2</div>,
  },
  {
    name: "Date",
    use: "Birthdays, event days, and deadlines.",
    control: (
      <div className={`${specimenBox} justify-between`}>
        <span className="tabular-nums">28/11/2026</span>
        <CalendarDays className="size-4 text-steam" />
      </div>
    ),
  },
  {
    name: "Yes / No",
    use: "A checkbox for questions with a yes or no answer.",
    control: (
      <div className={`${specimenBox} gap-3`}>
        <span className="grid size-4 place-items-center rounded-[4px] bg-milk text-decoction">
          <Check className="size-3" strokeWidth={3} />
        </span>
        <span>Yes</span>
      </div>
    ),
  },
  {
    name: "Password",
    use: "Hidden as it's typed, for codes and passphrases.",
    control: <div className={`${specimenBox} tracking-[0.3em]`}>••••••••</div>,
  },
];

export default function Home() {
  return (
    <div className="min-h-svh bg-decoction font-body text-milk selection:bg-cardamom selection:text-decoction">
      <RedirectIfSignedIn />

      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <Link
          href="/"
          className={`rounded-md font-display text-xl font-bold tracking-[-0.02em] ${focusRing}`}
        >
          ChaiForms
        </Link>
        <nav className="flex items-center gap-2 text-[15px]">
          <Link
            href="/login"
            className={`rounded-lg px-3 py-2 text-steam transition-colors hover:text-milk ${focusRing}`}
          >
            Log in
          </Link>
          <Link
            href="/signup"
            className={`rounded-lg border border-kulhad-line px-4 py-2 transition-colors hover:border-steam ${focusRing}`}
          >
            Sign up
          </Link>
        </nav>
      </header>

      <main>
        {/* Hero */}
        <section className="mx-auto grid max-w-6xl items-center gap-14 px-6 pt-10 pb-24 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:pt-16 lg:pb-32">
          <div>
            <h1 className="font-display text-[clamp(2.75rem,6.4vw,5.25rem)] leading-[0.95] font-bold tracking-[-0.035em] text-balance">
              Make a form in the time it takes to brew chai.
            </h1>
            <p className="mt-7 max-w-[50ch] text-lg leading-relaxed text-steam">
              Add the questions you need, share one link, and read every answer in your dashboard.
              Set a closing time and the form stops taking answers on its own.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link href="/signup" className={primaryButton}>
                Create your first form
              </Link>
              <Link
                href="/login"
                className={`inline-flex items-center rounded-xl py-3 text-[15px] sm:px-4 text-milk underline decoration-kulhad-line underline-offset-[6px] transition-colors hover:decoration-steam ${focusRing}`}
              >
                I already have an account
              </Link>
            </div>
          </div>

          <div className="mx-auto w-full max-w-md lg:mr-0">
            <LiveFormDemo />
          </div>
        </section>

        {/* How it works: a real sequence, so it's numbered */}
        <section
          aria-labelledby="how-it-works"
          className="border-t border-kulhad-line"
        >
          <div className="mx-auto max-w-6xl px-6 py-20 lg:py-28">
            <h2
              id="how-it-works"
              className="max-w-[20ch] font-display text-[clamp(2rem,3.6vw,3rem)] leading-[1.02] font-bold tracking-[-0.03em]"
            >
              From blank page to answers in four steps.
            </h2>
            <ol className="mt-14 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map((step, index) => (
                <li key={step.title} className="border-l border-kulhad-line pl-5">
                  <span
                    aria-hidden
                    className="block font-display text-5xl leading-none font-bold text-cardamom tabular-nums"
                  >
                    {index + 1}
                  </span>
                  <h3 className="mt-5 text-lg font-medium text-milk">{step.title}</h3>
                  <p className="mt-2 leading-relaxed text-steam">{step.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Field types */}
        <section aria-labelledby="field-types" className="border-t border-kulhad-line">
          <div className="mx-auto grid max-w-6xl gap-12 px-6 py-20 lg:grid-cols-[1fr_2fr] lg:py-28">
            <div>
              <h2
                id="field-types"
                className="max-w-[14ch] font-display text-[clamp(2rem,3.6vw,3rem)] leading-[1.02] font-bold tracking-[-0.03em]"
              >
                Six field types cover most questions.
              </h2>
              <p className="mt-5 max-w-[38ch] leading-relaxed text-steam">
                Questions show up on the public page in the order you add them, each with its
                label and an optional hint underneath.
              </p>
            </div>
            <ul className="grid gap-x-10 sm:grid-cols-2">
              {fieldTypes.map((field) => (
                <li key={field.name} className="border-t border-kulhad-line py-6">
                  <h3 className="font-medium text-milk">{field.name}</h3>
                  <p className="mt-1 text-[15px] leading-relaxed text-steam">{field.use}</p>
                  <div className="mt-4" aria-hidden>
                    {field.control}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Closing time */}
        <section aria-labelledby="closing-time" className="border-t border-kulhad-line">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-20 lg:grid-cols-2 lg:py-28">
            <div>
              <h2
                id="closing-time"
                className="max-w-[16ch] font-display text-[clamp(2rem,3.6vw,3rem)] leading-[1.02] font-bold tracking-[-0.03em]"
              >
                Forms close when you say so.
              </h2>
              <p className="mt-5 max-w-[46ch] leading-relaxed text-steam">
                Pick a closing date and time when you create the form. Until then, answers come in.
                After it, the link still opens, but new answers are turned away, so a sign-up sheet
                never fills up after the deadline.
              </p>
            </div>

            <figure aria-label="A form open from Monday morning until Friday afternoon">
              <div className="flex justify-between text-sm text-steam">
                <span>Published Monday, 9:00 am</span>
                <span className="text-saffron">Closes Friday, 4:00 pm</span>
              </div>
              <div className="relative mt-3 flex h-14 overflow-hidden rounded-2xl border border-kulhad-line">
                <div className="flex w-3/4 items-center bg-kulhad px-4 text-sm text-milk">
                  <span className="mr-2 size-2 rounded-full bg-cardamom" aria-hidden />
                  Taking answers
                </div>
                <div className="w-1 bg-saffron" aria-hidden />
                <div className="flex flex-1 items-center bg-[repeating-linear-gradient(135deg,transparent_0_6px,#3d2a1e_6px_8px)] px-3 text-sm text-steam">
                  Closed
                </div>
              </div>
              <figcaption className="mt-4 text-sm text-steam">
                Someone who opens the link late sees: &ldquo;Time for filling is up. The form is
                closed.&rdquo;
              </figcaption>
            </figure>
          </div>
        </section>

        {/* Closing call to action */}
        <section className="border-t border-kulhad-line">
          <div className="mx-auto flex max-w-6xl flex-col items-start gap-8 px-6 py-24 lg:flex-row lg:items-end lg:justify-between lg:py-32">
            <h2 className="max-w-[16ch] font-display text-[clamp(2.25rem,4.8vw,4rem)] leading-[0.98] font-bold tracking-[-0.035em]">
              Your next form is a few minutes away.
            </h2>
            <Link href="/signup" className={primaryButton}>
              Create your first form
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-kulhad-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-8 text-sm text-steam">
          <span className="font-display text-base font-bold tracking-[-0.02em] text-milk">
            ChaiForms
          </span>
          <nav className="flex gap-5">
            <Link href="/login" className={`rounded hover:text-milk ${focusRing}`}>
              Log in
            </Link>
            <Link href="/signup" className={`rounded hover:text-milk ${focusRing}`}>
              Sign up
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
