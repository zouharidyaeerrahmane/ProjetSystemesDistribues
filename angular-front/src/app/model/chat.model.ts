export type ChatState =
  | { type: 'SENT' }
  | { type: 'RESPONSE'; content: string; complete: boolean }
  | { type: 'ERROR'; errorMessage: string };
