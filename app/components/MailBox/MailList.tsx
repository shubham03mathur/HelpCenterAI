"use client";

import { useEffect, useMemo, useState } from "react";

interface DraftResponse {
  subject: string;
  body: string;
}

interface ReviewDetails {
  email_id: string;
  name?: string;
  cx_message?: string;
  draft_response?: DraftResponse | string;
  urgency?: string;
  intent?: string;
}

interface PendingReview {
  JobTracking: {
    conversation_id: string;
    result?: { interrupt?: { details?: ReviewDetails } } | null;
  };
}

interface Email {
  id: string;
  name: string;
  email: string;
  draft_response: DraftResponse;
  meta: {
    urgency?: string;
    intent?: string;
    original_message?: string;
  };
}

const fallbackDraft: DraftResponse = { subject: "Support response", body: "" };

const toDraft = (value: DraftResponse | string | undefined): DraftResponse => {
  if (typeof value === "string") return { ...fallbackDraft, body: value };
  return value?.subject && value.body ? value : fallbackDraft;
};

const titleCase = (value?: string) =>
  value ? value.charAt(0).toUpperCase() + value.slice(1) : "Unknown";

const formatMessage = (value?: string) =>
  value
    ?.split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .join("\n\n") ?? "";

const urgencyTone = (urgency?: string) => {
  if (urgency === "high" || urgency === "critical") return "text-red-500";
  if (urgency === "medium") return "text-amber-500";
  return "text-muted-foreground";
};

const MailList = () => {
  const [emails, setEmails] = useState<Email[]>([]);
  const [selectedId, setSelectedId] = useState<string>();
  const [draft, setDraft] = useState<DraftResponse>(fallbackDraft);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const fetchEmails = async () => {
      try {
        const response = await fetch("/api/proxy/agent-runs/review", { signal: controller.signal });
        if (!response.ok) throw new Error(`Failed to fetch reviews (${response.status})`);
        const reviewEmails = (await response.json()) as PendingReview[];
        const reviewItems = reviewEmails.flatMap((item): Email[] => {
          const review = item?.JobTracking;
          const details = review?.result?.interrupt?.details;
          if (!details?.email_id || !review.conversation_id) return [];
          return [{
            id: review.conversation_id,
            name: details.name ?? details.email_id,
            email: details.email_id,
            draft_response: toDraft(details.draft_response),
            meta: {
              urgency: details.urgency,
              intent: details.intent,
              original_message: formatMessage(details.cx_message),
            },
          }];
        });
        setEmails(reviewItems);
        if (reviewItems[0]) {
          setSelectedId(reviewItems[0].id);
          setDraft(reviewItems[0].draft_response);
        }
      } catch (caught: unknown) {
        if (caught instanceof DOMException && caught.name === "AbortError") return;
        setError(caught instanceof Error ? caught.message : "Something went wrong");
      }
    };
    void fetchEmails();
    return () => controller.abort();
  }, []);

  const selected = useMemo(
    () => emails.find((email) => email.id === selectedId) ?? emails[0],
    [emails, selectedId],
  );

  const selectEmail = (email: Email) => {
    setSelectedId(email.id);
    setDraft(email.draft_response);
    setIsEditing(false);
  };

  const resume = async (approved: boolean) => {
    if (!selected) return;
    setIsSaving(true);
    setError(null);
    try {
      const response = await fetch(`/api/proxy/agent-runs/${selected.id}/resume`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversation_id: selected.id,
          payload: { approved, draft_response: draft },
        }),
      });
      if (!response.ok) throw new Error(`Unable to update this review (${response.status})`);
      setEmails((current) => current.filter((email) => email.id !== selected.id));
      setSelectedId(undefined);
      setIsEditing(false);
    } catch (caught: unknown) {
      setError(caught instanceof Error ? caught.message : "Unable to update this review");
    } finally {
      setIsSaving(false);
    }
  };

  if (error && emails.length === 0) {
    return <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">{error}</div>;
  }

  return (
    <section className="w-full pb-12">
      <div className="mb-8 flex items-center justify-between gap-4">
        <button title="Connect a support inbox" aria-label="Connect a support inbox" className="hidden rounded-xl bg-blue-500 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-600 md:block">Connect inbox</button>
      </div>

      <div className="grid min-h-155 overflow-hidden border border-border bg-background lg:grid-cols-[minmax(250px,0.95fr)_minmax(420px,1.4fr)_minmax(245px,0.85fr)]">
        <aside className="border-b border-border lg:border-b-0 lg:border-r">
          <div className="flex items-center justify-between border-b border-border px-6 py-5">
            <h2 className="font-bold text-foreground">Needs attention</h2>
            <span className="flex size-8 items-center justify-center rounded-full bg-red-500/10 text-sm font-bold text-red-500">{emails.length}</span>
          </div>
          <div className="divide-y divide-border">
            {emails.length === 0 && <p className="p-6 text-sm text-muted-foreground">No pending reviews.</p>}
            {emails.map((email) => (
              <button
                key={email.id}
                title={email.draft_response.subject || "Untitled request"}
                aria-label={`Open review: ${email.draft_response.subject || "Untitled request"}`}
                className={`w-full border-l-4 px-6 py-5 text-left transition ${selected?.id === email.id ? "border-blue-500 bg-surface" : "border-transparent hover:bg-surface"}`}
                onClick={() => selectEmail(email)}
              >
                <div className="truncate font-bold text-foreground">{email.draft_response.subject || "Untitled request"}</div>
                <div className="mt-3 truncate text-sm text-muted-foreground">{email.meta.original_message || "No customer message"}</div>
                <div className="mt-4 flex items-center justify-between text-xs font-semibold">
                  <span className={urgencyTone(email.meta.urgency)}>{titleCase(email.meta.urgency)} · {titleCase(email.meta.intent)}</span>
                  <span className="font-normal text-muted-foreground">Now</span>
                </div>
              </button>
            ))}
          </div>
        </aside>

        <main className="min-w-0 border-b border-border lg:border-b-0 lg:border-r">
          {selected ? (
            <>
              <div className="border-b border-border px-6 py-6 md:px-9">
                <h2 className="text-xl font-bold text-foreground md:text-2xl">{selected.draft_response.subject}</h2>
                <p className="mt-2 text-sm text-muted-foreground">{selected.email} · Email · Opened recently</p>
              </div>
              <div className="space-y-5 px-6 py-7 md:px-9">
                <div className="max-w-[90%] whitespace-pre-wrap border border-border bg-surface p-5 text-base leading-7 text-foreground">{selected.meta.original_message || "No customer message available."}</div>
                <div className="ml-auto max-w-[90%] whitespace-pre-wrap border border-blue-500/40 bg-blue-500/10 p-5 text-base leading-7 text-foreground">{draft.body || "No draft response available."}</div>
                <div className="border border-blue-500/40 bg-surface p-6">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3 text-sm font-bold text-blue-500"><span>AI draft · Requires approval</span><span>Structured response</span></div>
                  {isEditing ? (
                    <div className="space-y-3">
                      <input className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-blue-500" value={draft.subject} onChange={(event) => setDraft({ ...draft, subject: event.target.value })} aria-label="Draft subject" />
                      <textarea className="min-h-32 w-full rounded-lg border border-border bg-background p-3 text-base leading-7 text-foreground outline-none focus:border-blue-500" value={draft.body} onChange={(event) => setDraft({ ...draft, body: event.target.value })} aria-label="Draft body" />
                    </div>
                  ) : <p className="whitespace-pre-wrap text-base leading-7 text-foreground">{draft.body}</p>}
                  <div className="mt-5 flex flex-wrap gap-3">
                    <button title="Approve this draft and send it to the customer" aria-label="Approve this draft and send it to the customer" disabled={isSaving} onClick={() => void resume(true)} className="rounded-lg bg-blue-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-600 disabled:opacity-50">Approve &amp; send</button>
                    <button title={isEditing ? "Preview the formatted draft" : "Edit the subject and body"} aria-label={isEditing ? "Preview the formatted draft" : "Edit the subject and body"} onClick={() => setIsEditing((value) => !value)} className="rounded-lg border border-border bg-background px-4 py-3 text-sm font-semibold text-foreground hover:bg-surface">{isEditing ? "Preview draft" : "Edit draft"}</button>
                    <button title="Escalate this review without sending the draft" aria-label="Escalate this review without sending the draft" disabled={isSaving} onClick={() => void resume(false)} className="rounded-lg border border-border bg-background px-4 py-3 text-sm font-semibold text-foreground hover:bg-surface disabled:opacity-50">Escalate</button>
                  </div>
                </div>
              </div>
            </>
          ) : <div className="flex min-h-[620px] items-center justify-center p-8 text-center text-sm text-muted-foreground">Select a review to inspect the conversation.</div>}
        </main>

        <aside className="p-6 md:p-8">
          {selected ? (
            <>
              <h2 className="text-xl font-bold text-foreground">AI triage</h2>
              <div className="mt-7 divide-y divide-border border-y border-border">
                <div className="flex items-center justify-between py-5 text-sm"><span className="text-muted-foreground">Topic</span><span className="font-semibold text-foreground">{titleCase(selected.meta.intent)}</span></div>
                <div className="flex items-center justify-between py-5 text-sm"><span className="text-muted-foreground">Urgency</span><span className={`font-semibold ${urgencyTone(selected.meta.urgency)}`}>{titleCase(selected.meta.urgency)}</span></div>
                <div className="flex items-center justify-between py-5 text-sm"><span className="text-muted-foreground">Suggested action</span><span className="font-semibold text-foreground">{selected.meta.urgency === "high" || selected.meta.urgency === "critical" ? "Escalate" : "Review"}</span></div>
              </div>
              <h3 className="mt-9 text-lg font-bold text-foreground">Actions</h3>
              <div className="mt-5 grid gap-3">
                <button title="Assign this conversation to the billing team" aria-label="Assign this conversation to the billing team" onClick={() => void resume(false)} className="rounded-lg border border-border px-4 py-3 text-left text-sm font-semibold text-foreground hover:bg-surface">Assign to billing</button>
                <button title="Schedule a follow-up for this conversation" aria-label="Schedule a follow-up for this conversation" className="rounded-lg border border-border px-4 py-3 text-left text-sm font-semibold text-foreground hover:bg-surface">Schedule follow-up</button>
                <button title="View documentation used by the AI draft" aria-label="View documentation used by the AI draft" className="rounded-lg border border-border px-4 py-3 text-left text-sm font-semibold text-foreground hover:bg-surface">View source articles</button>
              </div>
            </>
          ) : <p className="text-sm text-muted-foreground">Triage details will appear here.</p>}
        </aside>
      </div>
      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
    </section>
  );
};

export default MailList;
