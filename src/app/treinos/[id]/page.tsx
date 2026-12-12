import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import WorkoutDetail from "../../ui/workout-detail";

export default async function WorkoutPlanPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/");

  const { data: plan } = await supabase
    .from("workout_plans")
    .select("id,nome,descricao,student:students(nome)")
    .eq("id", id)
    .eq("trainer_id", user.id)
    .maybeSingle();

  if (!plan) notFound();

  const { data: items } = await supabase
    .from("workout_items")
    .select("id,exercise_id,nome_exercicio,series,repeticoes,carga,descanso_segundos,observacoes,ordem,exercise:exercises(video_url)")
    .eq("workout_plan_id", id)
    .eq("trainer_id", user.id)
    .order("ordem", { ascending: true });

  const studentRelation = plan.student as unknown as { nome: string } | { nome: string }[] | null;
  const studentName = Array.isArray(studentRelation)
    ? studentRelation[0]?.nome ?? "Aluno"
    : studentRelation?.nome ?? "Aluno";

  return (
    <WorkoutDetail
      userId={user.id}
      plan={{ id: plan.id, nome: plan.nome, descricao: plan.descricao, studentName }}
      initialItems={(items ?? []).map((item: any) => ({ ...item, video_url: Array.isArray(item.exercise) ? item.exercise[0]?.video_url ?? null : item.exercise?.video_url ?? null }))}
    />
  );
}
