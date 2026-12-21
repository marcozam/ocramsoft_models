import type { HealthApplicationKind } from './health-record';
/**
 * What the team recorded about a reminder:
 * - `notified`: the tutor was told (WhatsApp or a call); the reminder leaves the
 *   list of pending ones for a few days and comes back if nothing happens.
 * - `appliedElsewhere`: applied at another clinic; hidden until a new application.
 * - `notPatient`: the pet is no longer a patient; hidden until a new application.
 * - `postponed`: hidden until `postponedUntil`.
 */
export type ReminderNoticeResult = 'notified' | 'appliedElsewhere' | 'notPatient' | 'postponed';
/** How the tutor was told. */
export type ReminderNoticeChannel = 'whatsapp' | 'phone' | 'other';
/** The last thing recorded about a reminder. */
export interface ReminderNotice {
    result: ReminderNoticeResult;
    channel: ReminderNoticeChannel | null;
    /** When it was recorded (ISO 8601, UTC). */
    at: string;
    userName: string | null;
    /** `YYYY-MM-DD`; only for `postponed`. */
    postponedUntil: string | null;
}
/**
 * A pet whose next vaccine, rabies vaccine or deworming is due or overdue: the
 * latest active application of that kind and its `nextApplicationDate`. One per
 * pet and kind. GET /veterinarian/reminders.
 */
export interface VaccinationReminder {
    /** The application the due date comes from (its id, as the applications API exposes it); notices attach to it. */
    applicationId: string;
    kind: HealthApplicationKind;
    petId: string;
    petName: string;
    speciesName: string | null;
    productName: string | null;
    /** Date of the last application (`YYYY-MM-DD`). */
    appliedDate: string | null;
    /** When the next one is due (`YYYY-MM-DD`). */
    dueDate: string;
    /** Primary tutor's contact (customer) id; `null` when the pet has none. */
    tutorId: string | null;
    tutorName: string | null;
    tutorPhone: string | null;
    /** The pet's next pending appointment (ISO 8601, UTC); `null` = none. */
    nextAppointmentAt: string | null;
    lastNotice: ReminderNotice | null;
}
/** Body of POST /veterinarian/reminders/notices: one notice for several reminders (a tutor's pets). */
export interface CreateReminderNoticeRequest {
    applicationIds: string[];
    result: ReminderNoticeResult;
    channel?: ReminderNoticeChannel | null;
    /** `YYYY-MM-DD`, required for `postponed`. */
    postponedUntil?: string | null;
}
/** Per-clinic settings, GET/PUT /veterinarian/reminders/settings. */
export interface VaccinationReminderSettings {
    /** Days before the due date a reminder shows up (1–60, default 7). */
    daysBefore: number;
    /**
     * WhatsApp message. Placeholders: {tutor}, {clinica}, {pendientes} (one line
     * per pet: «Luna: vacuna (2 de diciembre)»). `null` = the default text.
     */
    messageTemplate: string | null;
}
//# sourceMappingURL=vaccination-reminder.d.ts.map