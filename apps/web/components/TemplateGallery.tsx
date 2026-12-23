"use client";

import Link from "next/link";
import { ArrowUpRight, CalendarDays, Coffee, MessageCircle, Star } from "lucide-react";
import { templates, templateIds } from "@repo/trpc/client/templates";
import { cn } from "~/lib/utils";
import CreateFormDialog from "~/components/dashboard/CreateFormDialog";

const styles = {
  feedback: { icon: Star, color: "bg-sun" },
  rsvp: { icon: CalendarDays, color: "bg-grape" },
  chai: { icon: Coffee, color: "bg-peach" },
  contact: { icon: MessageCircle, color: "bg-mint" },
};

export function TemplateGallery({ dashboard = false }: { dashboard?: boolean }) {
  return (
    <div
      className={cn("grid gap-5 sm:grid-cols-2", dashboard ? "xl:grid-cols-4" : "lg:grid-cols-4")}
    >
      {templateIds.map((id) => {
        const { title, description, questions } = templates[id];
        const { icon: Icon, color } = styles[id];
        const className =
          "group flex h-full flex-col items-start rounded-[18px] border-[1.5px] border-ink bg-card p-6 text-left transition duration-200 hover:-translate-y-1 hover:shadow-paper focus-visible:shadow-paper";
        const content = (
          <>
            <span
              className={cn(
                "mb-7 grid size-12 -rotate-6 place-items-center rounded-xl border-[1.5px] border-ink transition-transform group-hover:rotate-0",
                color,
              )}
            >
              <Icon className="size-6" />
            </span>
            <span className="font-display text-[22px] font-bold tracking-tight">{title}</span>
            <span className="mt-1 mb-6 flex-1 text-sm leading-relaxed text-muted-foreground">
              {description}
            </span>
            <span className="flex w-full items-center justify-between gap-2 border-t pt-4 text-sm font-semibold">
              <span className="group-hover:hidden group-focus-visible:hidden">
                {questions.length} questions
              </span>
              <span className="hidden group-hover:inline group-focus-visible:inline">
                Use template
              </span>
              <ArrowUpRight className="size-5" />
            </span>
          </>
        );
        return dashboard ? (
          <CreateFormDialog
            key={id}
            templateId={id}
            trigger={<button className={className}>{content}</button>}
          />
        ) : (
          <Link
            key={id}
            className={className}
            href={`/signup?template=${id}`}
            aria-label={`Use ${title} template`}
          >
            {content}
          </Link>
        );
      })}
    </div>
  );
}
