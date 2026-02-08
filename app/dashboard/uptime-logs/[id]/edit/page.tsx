"use client";

import { createClient } from "@/lib/supabase/client";
import { useRouter, useParams } from "next/navigation";
import { useState, useEffect } from "react";
import Link from "next/link";

export default function EditUptimeLogPage() {
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [record, setRecord] = useState<Record<string, unknown> | null>(null);
  const router = useRouter();
  const params = useParams();

  useEffect(() => {
    async function fetchRecord() {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("uptime_logs")
        .select("*")
        .eq("id", params.id)
        .single();

      if (error) setError(error.message);
      else setRecord(data);
      setFetching(false);
    }
    fetchRecord();
  }, [params.id]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const supabase = createClient();

    const updates: Record<string, unknown> = {
      component_id: formData.get("component_id"),
      date: formData.get("date"),
      uptime_percentage: formData.get("uptime_percentage") ? Number(formData.get("uptime_percentage")) : null,
      downtime_minutes: formData.get("downtime_minutes") ? Number(formData.get("downtime_minutes")) : null,
    };

    const { error: updateError } = await supabase
      .from("uptime_logs")
      .update(updates)
      .eq("id", params.id);

    if (updateError) {
      setError(updateError.message);
      setLoading(false);
    } else {
      router.push("/dashboard/uptime-logs");
      router.refresh();
    }
  };

  if (fetching) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-200 border-t-brand-600" />
      </div>
    );
  }

  if (!record) {
    return (
      <div className="rounded-lg bg-red-50 border border-red-200 p-4">
        <p className="text-sm text-red-700">Uptime Log not found.</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-8">
        <Link href="/dashboard/uptime-logs" className="text-sm text-gray-500 hover:text-gray-700 mb-2 inline-flex items-center gap-1">
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
          </svg>
          Back to Uptime Logs
        </Link>
        <h1 className="text-2xl font-bold text-gray-900 mt-2">Edit Uptime Log</h1>
      </div>

      {error && (
        <div className="mb-6 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="card space-y-6">
        <div>
          <label htmlFor="component_id" className="label">Component Id</label>
          <input id="component_id" name="component_id" type="text" className="input" defaultValue={String(record.component_id ?? "")} required />
        </div>
        <div>
          <label htmlFor="date" className="label">Date</label>
          <input id="date" name="date" type="text" className="input" defaultValue={String(record.date ?? "")} required />
        </div>
        <div>
          <label htmlFor="uptime_percentage" className="label">Uptime Percentage</label>
          <input id="uptime_percentage" name="uptime_percentage" type="number" className="input" defaultValue={String(record.uptime_percentage ?? "")} step="0.01" />
        </div>
        <div>
          <label htmlFor="downtime_minutes" className="label">Downtime Minutes</label>
          <input id="downtime_minutes" name="downtime_minutes" type="number" className="input" defaultValue={String(record.downtime_minutes ?? "")} />
        </div>

        <div className="flex items-center gap-3 pt-4 border-t">
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? "Saving..." : "Update Uptime Log"}
          </button>
          <Link href="/dashboard/uptime-logs" className="btn-secondary">Cancel</Link>
        </div>
      </form>
    </div>
  );
}
