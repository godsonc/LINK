"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { GuestBanner } from "@/components/GuestBanner";
import { useAppointments } from "@/components/useAppointments";
import { useMessages } from "@/components/useMessages";
import { useProfile } from "@/components/useProfile";
import { useAuth } from "@/lib/auth-context";
import { serviceById } from "@/lib/catalog";
import { displayName } from "@/lib/identity-display";
import { useLink } from "@/lib/link-context";
import { NEED_COPY } from "@/lib/needs";
import { formatLongDate } from "@/lib/appointments";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

function startOfWeek(date: Date) {
  const next = new Date(date);
  const day = (next.getDay() + 6) % 7;
  next.setDate(next.getDate() - day);
  next.setHours(0, 0, 0, 0);
  return next;
}

function isoDay(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function firstName(fullName: string | null | undefined) {
  const value = fullName?.trim();
  if (!value) return null;
  return value.split(/\s+/)[0];
}

export function HomeDashboard() {
  const router = useRouter();
  const { user, isGuest } = useAuth();
  const profile = useProfile();
  const { session, resetResident } = useLink();
  const { items: bookings } = useAppointments();
  const { items: messages } = useMessages();
  const [courseIndex, setCourseIndex] = useState(0);
  const [monthCursor, setMonthCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const resolvedName = displayName({
    profileName: profile.details.fullName,
    accountName: user?.fullName,
    guest: Boolean(isGuest && !user),
  });
  const name =
    resolvedName === "Your profile"
      ? null
      : resolvedName === "Guest"
        ? "guest"
        : firstName(resolvedName);
  const activeBookings = bookings.filter((item) => item.status !== "cancelled");
  const pathway = session.pathway;
  const visibleSteps = pathway.slice(courseIndex, courseIndex + 2);
  const week = useMemo(() => {
    const start = startOfWeek(new Date());
    return WEEKDAYS.map((label, index) => {
      const day = new Date(start);
      day.setDate(start.getDate() + index);
      const key = isoDay(day);
      const bookingCount = activeBookings.filter((item) => item.date === key).length;
      const messageCount = messages.filter((item) => item.at.slice(0, 10) === key).length;
      return { label, key, bookingCount, messageCount };
    });
  }, [activeBookings, messages]);
  const weekMax = Math.max(
    4,
    ...week.map((day) => day.bookingCount + day.messageCount),
  );
  const bookingDays = new Set(activeBookings.map((item) => item.date));
  const calendar = useMemo(() => {
    const year = monthCursor.getFullYear();
    const month = monthCursor.getMonth();
    const first = new Date(year, month, 1);
    const lead = (first.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: { date: Date | null; iso: string | null }[] = [];
    for (let i = 0; i < lead; i += 1) cells.push({ date: null, iso: null });
    for (let day = 1; day <= daysInMonth; day += 1) {
      const date = new Date(year, month, day);
      cells.push({ date, iso: isoDay(date) });
    }
    while (cells.length % 7 !== 0) cells.push({ date: null, iso: null });
    return cells;
  }, [monthCursor]);
  const todayIso = isoDay(new Date());
  const tasks = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const rows: { id: string; title: string; detail: string; done: boolean; href: string }[] =
      [];
    for (const step of session.nextSteps) {
      rows.push({
        id: step.id,
        title: step.title,
        detail: step.detail,
        done: false,
        href: step.serviceId ? `/services/${step.serviceId}` : "/pathway/plan",
      });
    }
    for (const booking of activeBookings) {
      const when = new Date(booking.date);
      when.setHours(0, 0, 0, 0);
      rows.push({
        id: booking.id,
        title: booking.serviceName,
        detail: `${formatLongDate(booking.date)}${booking.time ? ` at ${booking.time}` : ""}`,
        done: when.getTime() < today.getTime() || booking.status === "waitlist",
        href: `/bookings/${booking.id}`,
      });
    }
    if (pathway.length && session.followUp) {
      rows.push({
        id: "follow-up-done",
        title: "Follow-up",
        detail: "You told us how the pathway went.",
        done: true,
        href: "/follow-up",
      });
    } else if (pathway.length) {
      rows.push({
        id: "follow-up",
        title: "Did you get the help you needed?",
        detail: "A short follow-up when you are ready.",
        done: false,
        href: "/follow-up",
      });
    }
    return rows.slice(0, 6);
  }, [activeBookings, pathway.length, session.followUp, session.nextSteps]);
  const doneCount = tasks.filter((item) => item.done).length;

  return (
    <div className="space-y-5 pb-6">
      <GuestBanner />
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            {name ? `Welcome back, ${name}!` : "Welcome back!"}
          </h1>
          <p className="mt-1 text-muted">Here’s your pathway</p>
        </div>
        <ul className="grid grid-cols-3 gap-3 sm:gap-6">
          <Stat
            label="Pathway steps"
            value={pathway.length}
            icon="path"
          />
          <Stat label="Bookings" value={activeBookings.length} icon="book" />
          <Stat label="Messages" value={messages.length} icon="people" />
        </ul>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <section className="rounded-card bg-paper p-5 shadow-card">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">Progress</h2>
            <p className="rounded-full bg-field px-3 py-1 text-sm text-muted">This week</p>
          </div>
          <div className="mt-6 flex h-44 items-end gap-2 sm:gap-3">
            {week.map((day) => {
              const total = day.bookingCount + day.messageCount;
              const height = Math.max(8, (total / weekMax) * 100);
              const bookingShare =
                total === 0 ? 0 : (day.bookingCount / total) * 100;
              return (
                <div key={day.key} className="flex min-w-0 flex-1 flex-col items-center gap-2">
                  <div
                    className="flex w-full max-w-[2.5rem] flex-col justify-end overflow-hidden rounded-t-md bg-field"
                    style={{ height: `${height}%` }}
                    title={`${day.label}: ${day.bookingCount} bookings, ${day.messageCount} messages`}
                  >
                    {day.messageCount > 0 ? (
                      <span
                        className="block w-full bg-[#E07A2F]"
                        style={{ height: `${100 - bookingShare}%` }}
                      />
                    ) : null}
                    {day.bookingCount > 0 ? (
                      <span
                        className="block w-full bg-brand"
                        style={{ height: `${bookingShare}%` }}
                      />
                    ) : null}
                  </div>
                  <span className="text-xs text-muted">{day.label}</span>
                </div>
              );
            })}
          </div>
          <p className="mt-4 text-sm text-muted">
            Purple is bookings this week. Orange is messages received.
          </p>
        </section>

        <section className="rounded-card bg-paper p-5 shadow-card">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">
              My pathway{" "}
              <span className="font-normal text-muted">({pathway.length})</span>
            </h2>
            <Link href="/pathway/plan" className="text-sm font-medium text-brand">
              View all
            </Link>
          </div>
          {pathway.length === 0 ? (
            <div className="mt-8 space-y-3">
              <p className="text-muted">No pathway yet. Tell us what you need.</p>
              <Link
                href="/who"
                className="inline-flex min-h-target items-center rounded-full bg-brand px-5 font-semibold text-paper"
              >
                Continue your pathway
              </Link>
            </div>
          ) : (
            <div className="mt-6 flex items-stretch gap-2">
              <button
                type="button"
                className="flex h-11 w-11 shrink-0 items-center justify-center self-center rounded-full text-xl text-muted disabled:opacity-30"
                disabled={courseIndex === 0}
                onClick={() => setCourseIndex((value) => Math.max(0, value - 1))}
                aria-label="Previous pathway steps"
              >
                ‹
              </button>
              <div className="grid min-w-0 flex-1 gap-4 sm:grid-cols-2">
                {visibleSteps.map((step, offset) => {
                  const index = courseIndex + offset;
                  const service = serviceById(step.serviceId);
                  const percent = Math.round(((index + 1) / pathway.length) * 100);
                  return (
                    <article key={`${step.serviceId}-${index}`} className="min-w-0">
                      <p className="text-sm font-semibold text-muted">
                        {String(index + 1).padStart(2, "0")}
                      </p>
                      <h3 className="mt-2 truncate text-base font-semibold">
                        {service?.name ?? step.title}
                      </h3>
                      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-field">
                        <span
                          className="block h-full rounded-full bg-brand"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                      <p className="mt-2 text-sm text-muted">
                        {NEED_COPY[step.needId].short} · Step {index + 1} of {pathway.length}
                      </p>
                    </article>
                  );
                })}
              </div>
              <button
                type="button"
                className="flex h-11 w-11 shrink-0 items-center justify-center self-center rounded-full text-xl text-muted disabled:opacity-30"
                disabled={courseIndex >= Math.max(0, pathway.length - 2)}
                onClick={() =>
                  setCourseIndex((value) =>
                    Math.min(Math.max(0, pathway.length - 2), value + 1),
                  )
                }
                aria-label="Next pathway steps"
              >
                ›
              </button>
            </div>
          )}
          {pathway.length > 0 ? (
            <button
              type="button"
              className="mt-6 text-sm font-medium text-brand"
              onClick={() => {
                resetResident();
                router.push("/who");
              }}
            >
              Start again
            </button>
          ) : null}
        </section>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.15fr_1fr]">
        <section className="rounded-card bg-paper p-5 shadow-card">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">Upcoming agenda</h2>
            <div className="flex items-center gap-1">
              <button
                type="button"
                className="flex h-11 w-11 items-center justify-center rounded-full text-xl text-muted"
                onClick={() =>
                  setMonthCursor(
                    (current) =>
                      new Date(current.getFullYear(), current.getMonth() - 1, 1),
                  )
                }
                aria-label="Previous month"
              >
                ‹
              </button>
              <p className="min-w-[9rem] text-center text-sm font-medium">
                {MONTHS[monthCursor.getMonth()]} {monthCursor.getFullYear()}
              </p>
              <button
                type="button"
                className="flex h-11 w-11 items-center justify-center rounded-full text-xl text-muted"
                onClick={() =>
                  setMonthCursor(
                    (current) =>
                      new Date(current.getFullYear(), current.getMonth() + 1, 1),
                  )
                }
                aria-label="Next month"
              >
                ›
              </button>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-7 gap-y-2 text-center text-sm">
            {WEEKDAYS.map((day) => (
              <p key={day} className="py-1 font-medium text-muted">
                {day}
              </p>
            ))}
            {calendar.map((cell, index) => {
              if (!cell.date || !cell.iso) {
                return <div key={`empty-${index}`} />;
              }
              const hasBooking = bookingDays.has(cell.iso);
              const isToday = cell.iso === todayIso;
              return (
                <div key={cell.iso} className="flex flex-col items-center py-1">
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-full ${
                      isToday ? "bg-brand text-paper" : ""
                    }`}
                  >
                    {cell.date.getDate()}
                  </span>
                  {hasBooking ? (
                    <span className="mt-0.5 h-1.5 w-1.5 rounded-full bg-brand" />
                  ) : (
                    <span className="mt-0.5 h-1.5 w-1.5" />
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-card bg-paper p-5 shadow-card">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">
              Next actions{" "}
              <span className="font-normal text-muted">({tasks.length})</span>
            </h2>
            {tasks.length > 0 ? (
              <p className="text-sm text-muted">
                {doneCount}/{tasks.length} complete
              </p>
            ) : null}
          </div>
          {tasks.length === 0 ? (
            <p className="mt-6 text-muted">
              When you have a pathway or booking, your next actions will show here.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-line/10">
              {tasks.map((task) => (
                <li key={task.id}>
                  <Link
                    href={task.href}
                    className="flex min-h-target items-start gap-3 py-3"
                  >
                    <span
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                        task.done
                          ? "border-brand bg-brand text-paper"
                          : "border-line/30"
                      }`}
                      aria-hidden
                    >
                      {task.done ? "✓" : null}
                    </span>
                    <span>
                      <span className="block font-medium">{task.title}</span>
                      <span className="block text-sm text-muted">{task.detail}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  icon,
}: {
  label: string;
  value: number;
  icon: "path" | "book" | "people";
}) {
  return (
    <li className="flex items-center gap-2 sm:gap-3">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center text-ink">
        {icon === "path" ? (
          <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" aria-hidden>
            <path
              d="M6 4h9a3 3 0 0 1 3 3v13H9a3 3 0 0 0-3 3V4Z"
              stroke="currentColor"
              strokeWidth="1.7"
            />
            <path d="M9 8h7M9 12h7" stroke="currentColor" strokeWidth="1.7" />
          </svg>
        ) : null}
        {icon === "book" ? (
          <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" aria-hidden>
            <path
              d="M4 19V6a2 2 0 0 1 2-2h5v15H6a2 2 0 0 0-2 2Zm9-15h5a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2h-5V4Z"
              stroke="currentColor"
              strokeWidth="1.7"
            />
          </svg>
        ) : null}
        {icon === "people" ? (
          <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" aria-hidden>
            <circle cx="9" cy="8" r="2.4" stroke="currentColor" strokeWidth="1.7" />
            <circle cx="16" cy="9" r="2" stroke="currentColor" strokeWidth="1.7" />
            <path
              d="M4.5 18c.8-2.4 2.6-3.6 4.5-3.6s3.7 1.2 4.5 3.6M13 16.5c.6-1.4 1.8-2.2 3.2-2.2 1.5 0 2.7.9 3.3 2.4"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
          </svg>
        ) : null}
      </span>
      <span>
        <span className="block text-2xl font-semibold leading-none">{value}</span>
        <span className="mt-1 block text-xs text-muted sm:text-sm">{label}</span>
      </span>
    </li>
  );
}
