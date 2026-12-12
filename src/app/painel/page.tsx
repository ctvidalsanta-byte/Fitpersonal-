import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Dashboard from "../ui/dashboard";

export default async function Painel() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/");
  const [{ data: profile }, { data: students }, { count: plansCount }, { count: assessmentsCount }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    supabase.from("students").select("*").eq("trainer_id", user.id).order("created_at", { ascending: false }),
    supabase.from("workout_plans").select("id", { count: "exact", head: true }).eq("trainer_id", user.id),
    supabase.from("assessments").select("id", { count: "exact", head: true }).eq("trainer_id", user.id),
  ]);
  return <Dashboard user={{ id: user.id, email: user.email ?? "" }} profile={profile} initialStudents={students ?? []} counts={{ plans: plansCount ?? 0, assessments: assessmentsCount ?? 0 }} />;
}
