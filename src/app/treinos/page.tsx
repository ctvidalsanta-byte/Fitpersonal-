import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import WorkoutManager from "../ui/workout-manager";

export default async function TreinosPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/");

  const [{ data: students }, { data: plans }] = await Promise.all([
    supabase.from("students").select("id,nome").eq("trainer_id", user.id).eq("status", "ativo").order("nome"),
    supabase.from("workout_plans")
      .select("id,nome,descricao,data_inicio,data_fim,status,student:students(nome)")
      .eq("trainer_id", user.id)
      .order("created_at", { ascending: false }),
  ]);

  return (
    <WorkoutManager
      userId={user.id}
      students={students ?? []}
      initialPlans={(plans ?? []) as any}
    />
  );
}
