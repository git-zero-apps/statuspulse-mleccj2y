"use client";

import { createClient } from "@/lib/supabase/client";
import { useRouter, useParams } from "next/navigation";
import { useState, useEffect } from "react";
import Link from "next/link";

export default function EditScheduledMaintenancePage() {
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
        .from("scheduled_maintenances")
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
      status_page_id: formData.get("status_page_id"),
      title: formData.get("title"),
      description: formData.get("description"),
      scheduled_start: formData.get("scheduled_start"),
      scheduled_end: formData.get("scheduled_end"),
      status: formData.get("status"),
      auto_update_components: formData.get("auto_update_components") === "on",
      created_by: formData.get("created_by"),
    };

    const { error: updateError } = await supabase
      .from("scheduled_maintenances")
      .update(updates)
      .eq("id", params.id);

    if (updateError) {
      setError(updateError.message);
      setLoading(false);
    } else {
      router.push("/dashboard/scheduled-maintenances");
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
        <p className="text-sm text-red-700">Scheduled Maintenance not found.</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-8">
        <Link href="/dashboard/scheduled-maintenances" className="text-sm text-gray-500 hover:text-gray-700 mb-2 inline-flex items-center gap-1">
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
          </svg>
          Back to Scheduled Maintenances
        </Link>
        <h1 className="text-2xl font-bold text-gray-900 mt-2">Edit Scheduled Maintenance</h1>
      </div>

      {error && (
        <div className="mb-6 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="card space-y-6">
        <div>
          <label htmlFor="status_page_id" className="label">Status Page Id</label>
          <input id="status_page_id" name="status_page_id" type="text" className="input" defaultValue={String(record.status_page_id ?? "")} required />
        </div>
        <div>
          <label htmlFor="title" className="label">Title</label>
          <input id="title" name="title" type="text" className="input" defaultValue={String(record.title ?? "")} required />
        </div>
        <div>
          <label htmlFor="description" className="label">Description</label>
          <textarea id="description" name="description" rows={4} className="input" defaultValue={String(record.description ?? "")} required />
        </div>
        <div>
          <label htmlFor="scheduled_start" className="label">Scheduled Start</label>
          <input id="scheduled_start" name="scheduled_start" type="datetime-local" className="input" defaultValue={String(record.scheduled_start ?? "")} required />
        </div>
        <div>
          <label htmlFor="scheduled_end" className="label">Scheduled End</label>
          <input id="scheduled_end" name="scheduled_end" type="datetime-local" className="input" defaultValue={String(record.scheduled_end ?? "")} required />
        </div>
        <div>
          <label htmlFor="status" className="label">Status</label>
          <input id="status" name="status" type="text" className="input" defaultValue={String(record.status ?? "")} />
        </div>
        <div className="flex items-center gap-3">
          <input id="auto_update_components" name="auto_update_components" type="checkbox" defaultChecked={!!record.auto_update_components} className="h-4 w-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500" />
          <label htmlFor="auto_update_components" className="text-sm font-medium text-gray-700">Auto Update Components</label>
        </div>
        <div>
          <label htmlFor="created_by" className="label">Created By</label>
          <input id="created_by" name="created_by" type="text" className="input" defaultValue={String(record.created_by ?? "")} required />
        </div>

        <div className="flex items-center gap-3 pt-4 border-t">
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? "Saving..." : "Update Scheduled Maintenance"}
          </button>
          <Link href="/dashboard/scheduled-maintenances" className="btn-secondary">Cancel</Link>
        </div>
      </form>
    </div>
  );
}
