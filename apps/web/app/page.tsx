import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Brand, Underline } from "~/components/Brand";
import { WorkflowArt } from "~/components/WorkflowArt";
import { TemplateGallery } from "~/components/TemplateGallery";
import { LiveFormDemo } from "~/components/landing/LiveFormDemo";
import { RedirectIfSignedIn } from "~/components/landing/RedirectIfSignedIn";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "~/components/ui/accordion";
import "./landing.css";

const steps = [
  {
    step: "build",
    heading: "Build your form",
    body: "Add questions, pick answer types, and set a closing time.",
  },
  {
    step: "share",
    heading: "Share a link",
    body: "Send one link anywhere. Anyone can answer without an account.",
  },
  {
    step: "analyze",
    heading: "See the results",
    body: "Track responses as they arrive and spot trends over time.",
  },
] as const;

const questions = [
  [
    "Do I need an account to fill out a form?",
    "No. Anyone with the link can respond while the form is open. Only the person creating the form needs a ChaiForms account.",
  ],
  [
    "What kinds of questions can I add?",
    "Choose text, email, number, date, yes or no, a five-point rating, or a masked input. Mark questions as required and add a hint wherever people need more context.",
  ],
  [
    "Can I set a deadline?",
    "Yes. Choose a closing date and time when you create your form. The link stays available after the deadline, and visitors see that the form is closed.",
  ],
  [
    "Where can I see my results?",
    "Open Responses to search individual answers. Analytics shows daily counts for the last 7, 30, or 90 days and compares response totals across your forms.",
  ],
] as const;

export default function Home() {
  return (
    <div className="overflow-x-clip">
      <RedirectIfSignedIn />
      <header className="wrap-site flex h-[76px] items-center justify-between gap-4 sm:h-[94px]">
        <Brand className="max-sm:text-[22px]" />
        <nav
          aria-label="Explore"
          className="hidden items-center gap-10 text-[15px] font-medium md:flex"
        >
          <a href="#how-it-works">How it works</a>
          <a href="#templates">Templates</a>
          <a href="#faq">FAQ</a>
        </nav>
        <nav
          aria-label="Account"
          className="flex items-center gap-4 text-sm font-semibold sm:gap-7 sm:text-[15px]"
        >
          <Link href="/login">Log in</Link>
          <Link
            href="/signup"
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-ink px-4 text-white transition-colors hover:bg-ink/85 max-[360px]:hidden sm:h-11 sm:px-5"
          >
            Get started <ArrowUpRight className="size-[17px] max-sm:hidden" />
          </Link>
        </nav>
      </header>
      <main>
        <LiveFormDemo />
        <section
          id="how-it-works"
          className="border-y-[1.5px] border-ink bg-white"
          aria-label="How it works"
        >
          <ol className="wrap-site grid divide-y divide-ink/20 py-4 md:grid-cols-3 md:divide-x md:divide-y-0 md:py-12">
            {steps.map(({ step, heading, body }) => (
              <li key={step} className="step">
                <WorkflowArt step={step} className="w-[72px] shrink-0 xl:w-[84px]" />
                <div>
                  <h2 className="font-display text-[23px] leading-tight font-bold tracking-[-.04em]">
                    {heading}
                  </h2>
                  <p className="mt-1.5 max-w-[28ch] text-[15px] leading-[1.55] text-[#585750]">
                    {body}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>
        <section id="templates" className="wrap-site py-20 md:py-28">
          <h2 className="section-title mb-12">
            Start with a{" "}
            <span className="relative isolate">
              template
              <Underline />
            </span>
          </h2>
          <TemplateGallery />
        </section>
        <section
          id="faq"
          className="wrap-site grid gap-10 border-t border-ink/30 py-20 md:grid-cols-[.8fr_1.2fr] md:py-24"
        >
          <h2 className="section-title max-w-[12em]">
            Frequently asked{" "}
            <span className="relative isolate">
              questions
              <Underline />
            </span>
          </h2>
          <Accordion type="single" collapsible>
            {questions.map(([q, a]) => (
              <AccordionItem key={q} value={q}>
                <AccordionTrigger className="items-center py-5 text-lg font-semibold tracking-tight">
                  {q}
                </AccordionTrigger>
                <AccordionContent className="max-w-[64ch] pb-5 text-base leading-relaxed text-muted-foreground">
                  {a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>
        <section className="border-y-[1.5px] border-ink bg-grape">
          <div className="wrap-site flex flex-wrap items-center justify-between gap-7 py-16">
            <h2 className="section-title">Ready to ask away?</h2>
            <Link href="/signup" className="cta">
              Create a form <ArrowRight className="size-5" />
            </Link>
          </div>
        </section>
      </main>
      <footer className="wrap-site flex flex-wrap items-center justify-between gap-6 py-10">
        <Brand className="text-[22px]" />
        <nav aria-label="Footer" className="flex items-center gap-6 text-sm font-medium">
          <a href="#templates">Templates</a>
          <a href="#faq">FAQ</a>
          <Link href="/login">Log in</Link>
        </nav>
      </footer>
    </div>
  );
}
