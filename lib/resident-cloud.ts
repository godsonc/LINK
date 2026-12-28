import type { Appointment } from "./appointments";
import type { MessageThread } from "./messages";
import { createClient } from "./supabase/client";
import { hasSupabaseEnv } from "./supabase/env";
import { emptySession } from "./store";
import type { SessionState } from "./types";

export async function signedInUserId() {
  if (!hasSupabaseEnv) return null;
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    return user?.id ?? null;
  } catch {
    return null;
  }
}

export function sessionHasWork(session: SessionState) {
  return Boolean(
    session.story ||
      session.pathway.length ||
      session.referrals.length ||
      session.navigatorCase ||
      session.followUp,
  );
}

export async function pullResidentSession(): Promise<
  { kind: "skip" } | { kind: "missing" } | { kind: "ok"; session: SessionState }
> {
  const userId = await signedInUserId();
  if (!userId) return { kind: "skip" };
  const supabase = createClient();
  const { data, error } = await supabase
    .from("resident_sessions")
    .select("payload")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) return { kind: "skip" };
  if (!data) return { kind: "missing" };
  const payload =
    data.payload && typeof data.payload === "object"
      ? (data.payload as Partial<SessionState>)
      : {};
  return { kind: "ok", session: { ...emptySession(), ...payload } };
}

export async function pushResidentSession(session: SessionState) {
  const userId = await signedInUserId();
  if (!userId) return;
  const supabase = createClient();
  await supabase.from("resident_sessions").upsert({
    user_id: userId,
    payload: session,
    updated_at: new Date().toISOString(),
  });
}

export async function pullAppointments(): Promise<Appointment[] | null> {
  const userId = await signedInUserId();
  if (!userId) return null;
  const supabase = createClient();
  const { data, error } = await supabase
    .from("appointments")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error || !data) return null;
  return data.map(appointmentFromRow);
}

export async function pushAppointments(items: Appointment[]) {
  const userId = await signedInUserId();
  if (!userId) return;
  const supabase = createClient();
  const { data: existing } = await supabase
    .from("appointments")
    .select("id")
    .eq("user_id", userId);
  const keep = new Set(items.map((item) => item.id));
  const remove = (existing ?? [])
    .map((row) => row.id as string)
    .filter((id) => !keep.has(id));
  if (remove.length) {
    await supabase.from("appointments").delete().in("id", remove);
  }
  if (!items.length) return;
  await supabase.from("appointments").upsert(
    items.map((item) => ({
      id: item.id,
      user_id: userId,
      reference: item.reference,
      service_id: item.serviceId,
      service_name: item.serviceName,
      organisation: item.organisation,
      channel: item.channel,
      date: item.date,
      time: item.time,
      place: item.place,
      full_name: item.fullName,
      email: item.email,
      phone: item.phone,
      contact_method: item.contactMethod,
      notes: item.notes,
      access_needs: item.accessNeeds,
      status: item.status,
      created_at: item.createdAt,
    })),
  );
}

export async function pullMessages(): Promise<MessageThread[] | null> {
  const userId = await signedInUserId();
  if (!userId) return null;
  const supabase = createClient();
  const { data, error } = await supabase
    .from("message_threads")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error || !data) return null;
  return data.map((row) => ({
    id: String(row.id),
    from: String(row.sender ?? ""),
    preview: String(row.preview ?? ""),
    body: String(row.body ?? ""),
    at: String(row.created_at ?? new Date().toISOString()),
  }));
}

export async function pushMessages(threads: MessageThread[]) {
  const userId = await signedInUserId();
  if (!userId) return;
  const supabase = createClient();
  const { data: existing } = await supabase
    .from("message_threads")
    .select("id")
    .eq("user_id", userId);
  const keep = new Set(threads.map((item) => item.id));
  const remove = (existing ?? [])
    .map((row) => row.id as string)
    .filter((id) => !keep.has(id));
  if (remove.length) {
    await supabase.from("message_threads").delete().in("id", remove);
  }
  if (!threads.length) return;
  await supabase.from("message_threads").upsert(
    threads.map((item) => ({
      id: item.id,
      user_id: userId,
      sender: item.from,
      preview: item.preview,
      body: item.body,
      created_at: item.at,
    })),
  );
}

function appointmentFromRow(row: Record<string, unknown>): Appointment {
  return {
    id: String(row.id),
    reference: String(row.reference ?? ""),
    serviceId: String(row.service_id ?? ""),
    serviceName: String(row.service_name ?? ""),
    organisation: String(row.organisation ?? ""),
    channel: (row.channel as Appointment["channel"]) ?? "in_person",
    date: String(row.date ?? ""),
    time: String(row.time ?? ""),
    place: String(row.place ?? ""),
    fullName: String(row.full_name ?? ""),
    email: String(row.email ?? ""),
    phone: String(row.phone ?? ""),
    contactMethod: row.contact_method === "text" ? "text" : "email",
    notes: String(row.notes ?? ""),
    accessNeeds: String(row.access_needs ?? ""),
    status: (row.status as Appointment["status"]) ?? "booked",
    createdAt: String(row.created_at ?? new Date().toISOString()),
  };
}
