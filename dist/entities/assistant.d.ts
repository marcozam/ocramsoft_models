/**
 * The in-app help assistant («Asistente de Cuadra»): `POST /assistant/chat`
 * answers a question about using the app with what the account's plan has;
 * `POST /assistant/interest` records that the user wants a module the plan
 * lacks.
 */
export type AssistantRole = 'user' | 'assistant';
/** One earlier message of the conversation, oldest first. */
export interface AssistantTurn {
    role: AssistantRole;
    text: string;
}
export interface AssistantChatRequest {
    /** The user's new question. */
    message: string;
    /** The conversation so far; the server keeps only the last few turns. */
    history?: AssistantTurn[];
    /** The app URL the user is on (e.g. `/products`), to answer about that screen. */
    screen?: string;
}
/** A screen of the app the answer points to; `url` is an app route. */
export interface AssistantLink {
    label: string;
    url: string;
}
/** A module the account's plan lacks and the question needs. */
export interface AssistantOffer {
    /** Account module code (the token's `mods`), e.g. `inventory`. */
    module: string;
    title: string;
    summary: string;
}
export interface AssistantReply {
    /** Plain text; lines starting with `1.` or `-` are steps. */
    text: string;
    links: AssistantLink[];
    offer: AssistantOffer | null;
}
export interface AssistantInterestRequest {
    module: string;
}
//# sourceMappingURL=assistant.d.ts.map