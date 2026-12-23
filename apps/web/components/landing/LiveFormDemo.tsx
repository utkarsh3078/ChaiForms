"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, Pause, Play, RotateCcw, X } from "lucide-react";
import { ChaiBuddy, Underline } from "~/components/Brand";
import { Face, Rating, ratings } from "~/components/Rating";
import { cn } from "~/lib/utils";

const sample = [2, 3, 7, 13, 17];
const prompts = ["How was the event?", "Would you come back?", "What stood out to you?"];
const comment = "Loved the hands-on sessions!";

export function LiveFormDemo() {
  const [step, setStep] = useState(0);
  const [score, setScore] = useState(0);
  const [again, setAgain] = useState<boolean>();
  const [note, setNote] = useState("");
  const [playing, setPlaying] = useState(false);
  const [direction, setDirection] = useState(1);
  const [error, setError] = useState(false);
  const card = useRef<HTMLDivElement>(null);
  const done = step === 3;

  function reset() {
    setStep(0);
    setScore(0);
    setNote("");
    setAgain(undefined);
    setError(false);
    setDirection(1);
  }

  function toggleDemo() {
    if (!playing) {
      if (done) reset();
      card.current?.scrollIntoView({ block: "center" });
    }
    setPlaying(!playing);
    setError(false);
  }

  // Playback uses the same controls as the hands-on demo. Any interaction takes over.
  useEffect(() => {
    if (!playing) return;
    const writing = step === 2 && !note;
    const pick = (step === 0 && !score) || (step === 1 && again === undefined);
    const timer = window.setTimeout(
      () => {
        if (pick) {
          if (step === 0) setScore(5);
          else setAgain(true);
        } else if (writing) {
          setNote(comment);
        } else {
          setDirection(1);
          setStep(step + 1);
          if (step === 2) setPlaying(false);
        }
      },
      pick || writing ? 1000 : 1450,
    );
    return () => window.clearTimeout(timer);
  }, [playing, step, score, again, note]);

  function next(event: FormEvent) {
    event.preventDefault();
    setPlaying(false);
    if ((step === 0 && !score) || (step === 1 && again === undefined)) {
      setError(true);
      return;
    }
    setDirection(1);
    setStep(step + 1);
  }

  return (
    <section className="hero wrap-site" aria-label="Try ChaiForms">
      <div className="hero-copy">
        <h1 className="font-display">
          Forms that
          <br />
          feel{" "}
          <span className="relative isolate">
            human.
            <Underline className="-left-[2%] w-[103%]" />
          </span>
        </h1>
        <p className="mt-8 max-w-[26em] text-[clamp(1.05rem,1.45vw,1.25rem)] leading-[1.55] tracking-[-.015em] text-[#56544d]">
          Build a form in minutes, share a single link, and track responses as they come in.
        </p>
        <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
          <Link href="/signup" className="cta">
            Create a form <ArrowRight strokeWidth={2.3} className="size-5" />
          </Link>
          <button
            type="button"
            aria-controls="live-demo"
            onClick={toggleDemo}
            className="group flex items-center gap-2.5 py-3 text-[15px] font-semibold"
          >
            <span className="grid size-8 place-items-center rounded-full border-2 border-ink transition-colors group-hover:bg-sun">
              {playing ? (
                <Pause className="size-3.5 fill-current" />
              ) : (
                <Play className="ml-0.5 size-3.5 fill-current" />
              )}
            </span>
            {playing ? "Pause demo" : done ? "Replay demo" : "Play demo"}
          </button>
        </div>
      </div>

      <div className="hero-stage" ref={card} id="live-demo">
        <div className="dot-paper absolute -inset-x-[22%] -inset-y-[10%] -z-20 [mask-image:radial-gradient(ellipse,#000_30%,transparent_72%)]" />
        <div className="demo-note font-note" aria-hidden>
          {done ? "Your results!" : playing ? "Watch it go!" : "Try it out!"}
          <svg
            viewBox="0 0 106 53"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M99 6C74 32 35 32 44 15 55-4 70 44 8 42M19 32 6 42l13 8" />
          </svg>
        </div>
        <ChaiBuddy choice={score} done={done} className="demo-buddy" />
        <svg
          className="absolute top-[25%] -right-[12%] w-[9%]"
          aria-hidden
          viewBox="0 0 48 60"
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
        >
          <path d="M6 20 19 4m-5 29 28-10M17 45l18 4" />
        </svg>
        <svg
          className="absolute bottom-[6%] -left-[16%] w-[12%]"
          aria-hidden
          viewBox="0 0 64 86"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinejoin="round"
        >
          <path
            d="M25 2C27 23 31 30 47 32 31 34 27 40 25 61 22 42 19 34 3 32 19 30 22 24 25 2Z"
            fill="#ffda50"
          />
          <path d="M51 52Q52 67 62 68 52 70 51 83 50 70 40 68 50 67 51 52Z" fill="white" />
        </svg>
        <div className="demo-card-wrap">
          <div className="absolute inset-0 -z-10 translate-x-2 translate-y-1 rotate-[5deg] rounded-[22px] border-2 border-ink bg-grape" />
          <div className="demo-card">
            <div className="mb-5 flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2.5 font-display text-[clamp(1.12rem,1.55vw,1.35rem)] font-bold tracking-[-.04em]">
                <svg
                  viewBox="0 0 36 36"
                  className="size-8"
                  aria-hidden
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                >
                  <rect x="4" y="7" width="28" height="26" rx="4" fill="white" />
                  <path d="M4 15v-4q0-4 4-4h20q4 0 4 4v4Z" fill="#ffda50" />
                  <path d="M11 3v7m14-7v7M12 23l4 4 8-8" fill="none" />
                </svg>
                Event feedback
              </div>
              {playing ? (
                <button className="demo-tag" onClick={toggleDemo}>
                  <Pause className="size-3 fill-current" /> Pause
                </button>
              ) : (
                <span className="demo-tag">
                  <span className="size-2 rounded-full bg-[#248252]" />
                  Live demo
                </span>
              )}
            </div>
            <div className="flex items-center gap-4">
              <div
                role="progressbar"
                aria-label="Demo progress"
                aria-valuenow={Math.min(step + 1, 3)}
                aria-valuemin={0}
                aria-valuemax={3}
                className="h-2 flex-1 overflow-hidden rounded-full bg-[#ecebe6]"
              >
                <div
                  className="h-full origin-left rounded-full bg-sun transition-transform duration-500"
                  style={{ transform: `scaleX(${Math.min(step + 1, 3) / 3})` }}
                />
              </div>
              <span className="text-[13px] font-medium text-muted-foreground tabular-nums">
                {done ? "Done" : `${step + 1} of 3`}
              </span>
            </div>
            {done ? (
              <div className="mt-5 animate-arrive" role="status">
                <h2 className="flex items-center gap-2 font-display text-2xl font-bold tracking-tight">
                  <Check className="size-7 animate-check rounded-full bg-mint p-1" />
                  Response added!
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  43 demo responses, including yours.
                </p>
                <div className="mt-3 flex justify-around">
                  {sample.map((count, i) => {
                    const total = count + Number(i === score - 1);
                    return (
                      <div
                        key={i}
                        className="flex flex-col items-center text-xs"
                        aria-label={`${ratings[i]}: ${total}`}
                      >
                        <div className="flex h-20 flex-col justify-end gap-0.5 text-center font-semibold">
                          {total}
                          <div
                            className={cn(
                              "grow-bar w-8 rounded-t-md border border-ink",
                              i === score - 1 ? "bg-sun" : "bg-grape",
                            )}
                            style={{ height: total * 3, animationDelay: `${i * 55}ms` }}
                          />
                        </div>
                        <Face score={i + 1} className="mt-1 size-6" />
                      </div>
                    );
                  })}
                </div>
                <div className="mt-5 flex items-center justify-between gap-3">
                  <button
                    onClick={reset}
                    className="flex items-center gap-1.5 text-sm font-medium hover:underline"
                  >
                    <RotateCcw className="size-4" />
                    Try again
                  </button>
                  <Link className="demo-next" href="/signup?template=feedback">
                    Make your own <ArrowRight className="size-4" />
                  </Link>
                </div>
              </div>
            ) : (
              <form
                onSubmit={next}
                onPointerDown={() => setPlaying(false)}
                onFocus={() => setPlaying(false)}
                className="flex flex-1 flex-col"
              >
                <div
                  key={step}
                  className={cn("flex-1", direction === 1 ? "slide-forward" : "slide-back")}
                >
                  <h2
                    aria-live="polite"
                    id="demo-question"
                    className="my-6 font-display text-[clamp(1.45rem,2.15vw,1.95rem)] leading-tight font-bold tracking-[-.045em]"
                  >
                    {prompts[step]}
                  </h2>
                  {step === 0 ? (
                    <Rating
                      value={score}
                      labelId="demo-question"
                      onChange={(value) => {
                        setScore(value);
                        setError(false);
                      }}
                    />
                  ) : step === 1 ? (
                    <div role="group" aria-labelledby="demo-question" className="flex gap-3">
                      {[true, false].map((value) => {
                        const Icon = value ? Check : X;
                        return (
                          <button
                            key={String(value)}
                            type="button"
                            aria-pressed={again === value}
                            className="flex h-16 flex-1 items-center justify-center gap-2 rounded-xl border-2 border-ink text-base font-semibold transition hover:bg-accent aria-pressed:bg-sun aria-pressed:shadow-press"
                            onClick={() => {
                              setAgain(value);
                              setError(false);
                            }}
                          >
                            <Icon className="size-5" />
                            {value ? "Yes" : "No"}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <textarea
                      value={note}
                      maxLength={160}
                      onChange={(e) => setNote(e.target.value)}
                      aria-labelledby="demo-question"
                      className="h-[86px] w-full resize-none rounded-xl border border-input p-3 text-base outline-none focus:border-ink"
                      placeholder="Your thoughts (optional)"
                    />
                  )}
                </div>
                <div className="mt-7 flex items-center justify-between gap-2">
                  {error ? (
                    <p role="alert" className="text-sm text-destructive">
                      {step === 0 ? "Pick a rating first." : "Choose yes or no."}
                    </p>
                  ) : step > 0 ? (
                    <button
                      type="button"
                      className="flex items-center gap-2 py-2 text-sm font-medium"
                      onClick={() => {
                        setDirection(-1);
                        setStep(step - 1);
                        setError(false);
                      }}
                    >
                      <ArrowLeft className="size-4" /> Back
                    </button>
                  ) : (
                    <p className="text-[13px] text-muted-foreground">
                      {score ? "Rating selected" : "Select a rating"}
                    </p>
                  )}
                  <button type="submit" className="demo-next">
                    {step === 2 ? "Submit" : "Next"} <ArrowRight className="size-[18px]" />
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
