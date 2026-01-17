export const TENTH_STEP_QUESTIONS = [
  {
    id: "wasResentful",
    number: 1,
    question: "Was I resentful?",
    yesIsNegative: true,
  },
  {
    id: "wasDishonest",
    number: 2,
    question: "Was I dishonest?",
    yesIsNegative: true,
  },
  {
    id: "promptlyAdmittedWrong",
    number: 3,
    question: "Did I promptly admit when I was wrong today?",
    yesIsNegative: false,
  },
  {
    id: "owesApology",
    number: 4,
    question: "Do I owe an apology?",
    yesIsNegative: true,
  },
  {
    id: "actedFromFear",
    number: 5,
    question: "Did I do or say something today out of fear?",
    yesIsNegative: true,
  },
  {
    id: "keptSomethingSecret",
    number: 6,
    question: "Have I kept something to myself which should be discussed with another person at once?",
    yesIsNegative: true,
  },
  {
    id: "thoughtOfOthers",
    number: 7,
    question: "Did I think today of what I could do for others?",
    yesIsNegative: false,
  },
  {
    id: "wasKindAndLoving",
    number: 8,
    question: "Was I kind and loving towards all?",
    yesIsNegative: false,
  },
  {
    id: "reachedOutToRecovery",
    number: 9,
    question: "Did I reach out to someone in recovery today to see how they were doing?",
    yesIsNegative: false,
  },
  {
    id: "connectedWithHigherPower",
    number: 10,
    question: "Did I take the time to connect with my higher power through prayer or meditation today?",
    yesIsNegative: false,
  },
] as const;

export type QuestionId = typeof TENTH_STEP_QUESTIONS[number]["id"];
