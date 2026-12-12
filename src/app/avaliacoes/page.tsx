import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AssessmentManager from "../ui/assessment-manager";

export default async function AvaliacoesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/");
  const [{ data: students }, { data: assessments }] = await Promise.all([
    supabase.from("students").select("id,nome").eq("trainer_id", user.id).eq("status", "ativo").order("nome"),
    supabase.from("assessments").select("id,student_id,data_avaliacao,peso_kg,altura_cm,percentual_gordura,massa_muscular_kg,cintura_cm,quadril_cm,observacoes,student:students(nome)").eq("trainer_id", user.id).order("data_avaliacao", { ascending: false }),
  ]);
  return <AssessmentManager userId={user.id} students={students ?? []} initialAssessments={(assessments ?? []) as any} />;
}
