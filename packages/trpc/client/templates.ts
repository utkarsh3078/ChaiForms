// Shared between the template gallery and the API. Only the template ID travels
// from the client. The server supplies the actual questions when creating a form.
export const templateIds = ["feedback", "rsvp", "chai", "contact"] as const;
export type TemplateId = (typeof templateIds)[number];

export const templates = {
  feedback: {
    title: "Event feedback",
    description: "Tell us how the event went and what would make the next one even better.",
    questions: [
      {
        fieldDisplayText: "How was the event?",
        fieldKey: "rating",
        type: "RATING",
        isRequired: true,
      },
      {
        fieldDisplayText: "Would you come back?",
        fieldKey: "returning",
        type: "YES_NO",
        isRequired: true,
      },
      {
        fieldDisplayText: "What stood out to you?",
        fieldKey: "highlight",
        type: "TEXT",
        description: "Share a favorite moment or a suggestion.",
      },
    ],
  },
  rsvp: {
    title: "Event RSVP",
    description: "Let us know if you can make it so we can save you a seat.",
    questions: [
      {
        fieldDisplayText: "Will you be joining us?",
        fieldKey: "attending",
        type: "YES_NO",
        isRequired: true,
      },
      { fieldDisplayText: "How many guests will you bring?", fieldKey: "guests", type: "NUMBER" },
      { fieldDisplayText: "Any dietary restrictions?", fieldKey: "diet", type: "TEXT" },
    ],
  },
  chai: {
    title: "Chai order",
    description: "Place your order for the next tea break.",
    questions: [
      { fieldDisplayText: "How many cups?", fieldKey: "cups", type: "NUMBER", isRequired: true },
      { fieldDisplayText: "Extra ginger?", fieldKey: "ginger", type: "YES_NO" },
      { fieldDisplayText: "Any special requests?", fieldKey: "notes", type: "TEXT" },
    ],
  },
  contact: {
    title: "Contact form",
    description: "Leave a message and let us know how to get in touch.",
    questions: [
      {
        fieldDisplayText: "How can we help?",
        fieldKey: "message",
        type: "TEXT",
        isRequired: true,
        description: "Include any details that will help us answer.",
      },
      {
        fieldDisplayText: "Best way to reach you",
        fieldKey: "contact",
        type: "TEXT",
        isRequired: true,
      },
    ],
  },
} as const;

export function getTemplateId(value: string | null): TemplateId | undefined {
  return templateIds.find((id) => id === value);
}
