"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type Student = { id: string; nome: string };
type Plan = {
  id: string;
  nome: string;
  descricao: string | null;
  data_inicio: string | null;
  data_fim: string | null;
  status: string;
  student: { nome: string }[];
};

export default function WorkoutManager({
  userId,
  students,
  initialPlans,
}: {
  userId: string;
  students: Student[];
  initialPlans: Plan[];
}) {
  const [plans, setPlans] = useState(initialPlans);
  const [studentId, setStudentId] = useState(students[0]?.id ?? "");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  async function createPlan(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!studentId) {
      setNotice("Cadastre um aluno antes de criar um treino.");
      return;
    }
    setBusy(true);
    setNotice("");
    const supabase = createClient();
    const { data, error } = await supabase
      .from("workout_plans")
      .insert({
        trainer_id: userId,
        student_id: studentId,
        nome: name.trim(),
        descricao: description.trim() || null,
        data_inicio: start || null,
        data_fim: end || null,
      })
      .select("id,nome,descricao,data_inicio,data_fim,status,student:students(nome)")
      .single();
    setBusy(false);
    if (error) {
      setNotice("Não foi possível salvar o treino: " + error.message);
      return;
    }
    setPlans((current) => [data as Plan, ...current]);
    setName("");
    setDescription("");
    setStart("");
    setEnd("");
    setNotice("Plano de treino criado com sucesso.");
  }

  return (
    <main className="main-area" style={{ minHeight: "100vh", padding: "32px", background: "#f7f9fc" }}>
      <header className="topbar" style={{ marginBottom: 28 }}>
        <div>
          <span className="eyebrow">GESTÃO DE TREINOS</span>
          <h2>Planos de treino</h2>
          <p className="muted">Organize os programas de cada aluno.</p>
        </div>
        <Link href="/painel" className="primary" style={{ textDecoration: "none" }}>Voltar ao painel</Link>
      </header>

      <section className="panel" style={{ maxWidth: 760, marginBottom: 24 }}>
        <div className="panel-head">
          <div><h3>Novo plano</h3><p>Defina o aluno, o nome e o período do programa.</p></div>
        </div>
        {students.length === 0 ? (
          <div className="empty">
            <b>Nenhum aluno cadastrado</b>
            <p>Cadastre seu primeiro aluno para começar a montar os treinos.</p>
            <Link href="/painel" className="primary" style={{ textDecoration: "none" }}>Ir para alunos</Link>
          </div>
        ) : (
          <form onSubmit={createPlan} style={{ display: "grid", gap: 14 }}>
            <label>Aluno
              <select required value={studentId} onChange={(e) => setStudentId(e.target.value)}>
                {students.map((student) => <option key={student.id} value={student.id}>{student.nome}</option>)}
              </select>
            </label>
            <label>Nome do plano
              <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex.: Hipertrofia — divisão A/B/C" />
            </label>
            <label>Descrição
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Objetivos, frequência semanal e orientações..." rows={3} />
            </label>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 12 }}>
              <label>Data de início<input type="date" value={start} onChange={(e) => setStart(e.target.value)} /></label>
              <label>Data de término<input type="date" value={end} onChange={(e) => setEnd(e.target.value)} min={start || undefined} /></label>
            </div>
            <button className="primary" disabled={busy}>{busy ? "Salvando..." : "Criar plano de treino"}</button>
          </form>
        )}
        {notice && <p className="notice" role="status">{notice}</p>}
      </section>

      <section className="panel">
        <div className="panel-head"><div><h3>Planos cadastrados</h3><p>{plans.length} plano(s) no total.</p></div></div>
        {plans.length === 0 ? (
          <div className="empty"><b>Seus planos aparecerão aqui</b><p>Crie o primeiro plano para organizar a rotina dos seus alunos.</p></div>
        ) : (
          <div className="student-list">
            {plans.map((plan) => (
              <article className="student-row" key={plan.id}>
                <div className="student-avatar">▤</div>
                <div className="student-info">
                  <b>{plan.nome}</b>
                  <small>{plan.student?.[0]?.nome ?? "Aluno"} · {plan.descricao || "Sem descrição"}</small>
                  <small>{plan.data_inicio || "Sem início definido"} {plan.data_fim ? " até " + plan.data_fim : ""}</small>
                </div>
                <a className="primary" href={`/treinos/${plan.id}`} style={{ textDecoration: "none" }}>Abrir treino</a><span className="status">{plan.status}</span>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
