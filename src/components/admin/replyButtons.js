// The canned replies an admin can send from a lead. `template` is the name the backend expects;
// `what` finishes the sentence "Send ___ to <email>?" in the confirmation dialog.
export const REPLY_BUTTONS = [
  {
    template: "job_seeker",
    label: "Job seeker email",
    what: "the job seeker reply (asks them to contact hr@tritorc.com)",
  },
  {
    template: "supplier",
    label: "Supplier email",
    what: "the supplier reply",
  },
  {
    template: "regret",
    label: "Regret, can't help",
    what: "the \"we can't help you\" reply",
  },
  {
    template: "will_help",
    label: "We will help you",
    what: "the \"we will help you\" reply (also marks a new lead as Contacted)",
  },
  {
    template: "generic",
    label: "Generic reply",
    what: "the generic reply (thanks them and quotes their message)",
  },
];

export const replyLabel = (template) => (REPLY_BUTTONS.find((b) => b.template === template) || {}).label || template;
