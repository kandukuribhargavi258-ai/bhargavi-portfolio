"use client";

import { CheckCircle2, Mail, Trash2 } from "lucide-react";
import type { ContactMessage } from "@/types/portfolio";

interface MessagesTabProps {
  messages: ContactMessage[];
  onRefresh: () => Promise<void>;
  onToast: (type: "success" | "error", msg: string) => void;
}

export function MessagesTab({ messages, onRefresh, onToast }: MessagesTabProps) {
  const toggleRead = async (m: ContactMessage) => {
    const res = await fetch(`/api/admin/messages/${m.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_read: !m.is_read }),
    });
    if (res.ok) {
      await onRefresh();
    } else {
      onToast("error", "Unable to update message status.");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this contact message?")) return;
    const res = await fetch(`/api/admin/messages/${id}`, { method: "DELETE" });
    if (res.ok) {
      onToast("success", "Message deleted.");
      await onRefresh();
    } else {
      onToast("error", "Failed to delete message.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="font-serif text-2xl font-semibold text-[#35243D]">
          Contact Messages
        </h3>
        <p className="text-xs text-[#5E4A68]">
          Messages submitted through the public Contact Me form are securely stored here.
        </p>
      </div>

      {messages.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#8061A8]/25 bg-[#FFFDF8] p-12 text-center">
          <Mail className="mx-auto mb-3 h-9 w-9 text-[#9A7BC1]" />
          <p className="font-serif text-xl font-semibold text-[#35243D]">
            Your inbox is empty
          </p>
          <p className="mt-1 text-xs text-[#5E4A68]">
            New messages from recruiters and visitors will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map((m) => (
            <article
              key={m.id}
              className={`rounded-3xl border p-5 shadow-sm transition-colors ${
                m.is_read
                  ? "border-[#8061A8]/12 bg-[#FFFDF8]"
                  : "border-[#8061A8]/30 bg-[#F1ECFF]/45"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-serif text-lg font-semibold text-[#35243D]">
                      {m.sender_name}
                    </h4>
                    {!m.is_read ? (
                      <span className="rounded-full bg-[#8061A8] px-2.5 py-0.5 text-[10px] font-semibold text-[#FFFDF8]">
                        New
                      </span>
                    ) : null}
                  </div>
                  <a
                    href={`mailto:${m.sender_email}`}
                    className="text-xs font-medium text-[#8061A8] hover:underline"
                  >
                    {m.sender_email}
                  </a>
                  {m.subject ? (
                    <p className="mt-1 text-xs font-semibold text-[#35243D]">
                      Subject: {m.subject}
                    </p>
                  ) : null}
                </div>
                <span className="text-[11px] text-[#7B6586]">
                  {new Date(m.created_at).toLocaleString("en-IN")}
                </span>
              </div>

              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#5E4A68]">
                {m.message}
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-[#8061A8]/10 pt-3">
                <a
                  href={`mailto:${m.sender_email}?subject=Re: ${encodeURIComponent(
                    m.subject || "Portfolio Inquiry"
                  )}`}
                  className="btn-secondary rounded-full px-4 py-1.5 text-xs font-semibold"
                >
                  Reply via Email
                </a>
                <button
                  type="button"
                  onClick={() => toggleRead(m)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#8061A8]/20 px-3.5 py-1.5 text-xs font-semibold text-[#35243D] hover:bg-[#F1ECFF]"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {m.is_read ? "Mark Unread" : "Mark Read"}
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(m.id)}
                  className="rounded-full border border-rose-200 bg-rose-50 p-1.5 text-rose-600 hover:bg-rose-100"
                  aria-label="Delete message"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
