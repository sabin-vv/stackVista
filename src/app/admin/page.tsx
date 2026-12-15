
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import Button from "@/components/ui/Button";

type Stats = {
  total: number;
  published: number;
  drafts: number;
};

export default function AdminDashboard() {
  const router = useRouter();
  const [stats, setStats] = useState<Stats>({
    total: 0,
    published: 0,
    drafts: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      const supabase = createClient();

      try {
        const { data: { user }, error: authError } =
          await supabase.auth.getUser();

        if (authError || !user) {
          router.replace("/admin/login");
          return;
        }

        const { data: admin, error: adminError } = await supabase
          .from("admin_users")
          .select("user_id")
          .eq("user_id", user.id)
          .maybeSingle();

        if (adminError || !admin) {
          await supabase.auth.signOut();
          router.replace("/admin/login");
          return;
        }

        const [totalResult, publishedResult, draftResult] =
          await Promise.all([
            supabase.from("articles").select("*", {
              count: "exact",
              head: true,
            }),
            supabase.from("articles").select("*", {
              count: "exact",
              head: true,
            }).eq("status", "published"),
            supabase.from("articles").select("*", {
              count: "exact",
              head: true,
            }).eq("status", "draft"),
          ]);

        const queryError =
          totalResult.error ||
          publishedResult.error ||
          draftResult.error;

        if (queryError) throw queryError;

        setStats({
          total: totalResult.count ?? 0,
          published: publishedResult.count ?? 0,
          drafts: draftResult.count ?? 0,
        });
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load dashboard."
        );
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, [router]);

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.replace("/admin/login");
    router.refresh();
  }

  return (
        <main className="admin-page min-h-screen bg-slate-100">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-6 py-5 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              StackVista
            </h1>
            <p className="text-sm text-slate-500">
              Administration dashboard
            </p>
          </div>

          <Button
            variant="secondary"
            size="sm"
            onClick={handleLogout}
            className="rounded-lg px-4 py-2 text-slate-700"
          >
            Sign out
          </Button>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-10">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-8">
          <div>
            <h2 className="text-3xl font-bold text-slate-900">
              Dashboard
            </h2>
            <p className="text-slate-500 mt-1">
              Manage your technology news and software updates.
            </p>
          </div>

          <Link
            href="/admin/articles"
            className="inline-flex justify-center rounded-lg bg-blue-600 text-white px-5 py-3 font-semibold hover:bg-blue-700"
          >
            Manage articles
          </Link>
        </div>

        {loading ? (
          <p className="text-slate-500">Loading dashboard...</p>
        ) : error ? (
          <p role="alert" className="text-red-600">{error}</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {[
              { label: "Total articles", value: stats.total },
              { label: "Published", value: stats.published },
              { label: "Drafts", value: stats.drafts },
            ].map((item) => (
              <div
                key={item.label}
                className="bg-white rounded-xl border border-slate-200 p-6"
              >
                <p className="text-sm text-slate-500">{item.label}</p>
                <p className="text-3xl font-bold text-slate-900 mt-2">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        )}

        <section className="mt-8 bg-white rounded-xl border border-slate-200 p-6">
          <h3 className="text-lg font-semibold text-slate-900">
            Quick actions
          </h3>

          <div className="flex flex-wrap gap-3 mt-4">
            <Link
              href="/admin/articles"
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm hover:bg-slate-50"
            >
              View all articles
            </Link>

            <Link
              href="/admin/articles/new"
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm hover:bg-slate-50"
            >
              Create an article
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
