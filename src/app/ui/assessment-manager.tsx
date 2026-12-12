"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type Student = { id: string; nome: string };
type Assessment = {
  id: string; student_id: string; data_avaliacao: string; peso_kg: number | null;
  altura_cm: number | null; percentual_gordura: number | null; massa_muscular_kg: number | null;
  cintura_cm: number | null; quadril_cm: number | null; observacoes: string | null;
  student: { nome: string }[] | null;
};

export default function AssessmentManager({ userId, students, initialAssessments }: {
  userId: string; students: Student[]; initialAssessments: Assessment[];
}) {
  const [items, setItems] = useState(initialAssessments);
  const [studentId, setStudentId] = useState(students[0]?.id ?? "");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [weight, setWeight] = useState("");
  const [height, setHeight] = useState("");
  const [fat, setFat] = useState("");
  const [muscle, setMuscle] = useState("");
  const [waist, setWaist] = useState("");
  const [hip, setHip] = useState("");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const bmi = useMemo(() => {
    const w = Number(weight), h = Number(height) / 100;
    return w > 0 && h > 0 ? (w / (h * h)).toFixed(1) : "";
  }, [weight, height]);

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!studentId) { setNotice("Cadastre um aluno antes de registrar uma avaliação."); return; }
    setBusy(true); setNotice("");
    const supabase = createClient();
    const { data, error } = await supabase.from("assessments").insert({
      trainer_id: userId, student_id: studentId, data_avaliacao: date,
      peso_kg: weight ? Number(weight) : null, altura_cm: height ? Number(height) : null,
      percentual_gordura: fat ? Number(fat) : null, massa_muscular_kg: muscle ? Number(muscle) : null,
      cintura_cm: waist ? Number(waist) : null, quadril_cm: hip ? Number(hip) : null,
      observacoes: notes.trim() || null,
    }).select("id,student_id,data_avaliacao,peso_kg,altura_cm,percentual_gordura,massa_muscular_kg,cintura_cm,quadril_cm,observacoes,student:students(nome)").single();
    setBusy(false);
    if (error) { setNotice("Não foi possível salvar: " + error.message); return; }
    setItems(current => [data as Assessment, ...current]);
    setWeight(""); setHeight(""); setFat(""); setMuscle(""); setWaist(""); setHip(""); setNotes("");
    setNotice("Avaliação física registrada com sucesso.");
  }

  return <main className="main-area" style={{ minHeight: "100vh", padding: "32px", background: "#f7f9fc" }}>
    <header className="topbar" style={{ marginBottom: 28 }}>
      <div><span className="eyebrow">ACOMPANHAMENTO FÍSICO</span><h2>Avaliações físicas</h2><p className="muted">Registre medidas e acompanhe os resultados dos alunos.</p></div>
      <Link href="/painel" className="primary" style={{ textDecoration: "none" }}>Voltar ao painel</Link>
    </header>
    <section className="panel" style={{ maxWidth: 900, marginBottom: 24 }}>
      <div className="panel-head"><div><h3>Nova avaliação</h3><p>Preencha os dados disponíveis. Os campos são opcionais, exceto o aluno e a data.</p></div></div>
      {students.length === 0 ? <div className="empty"><b>Nenhum aluno cadastrado</b><p>Cadastre um aluno para iniciar as avaliações.</p><Link href="/painel" className="primary">Ir para alunos</Link></div> :
      <form onSubmit={save} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: "4px 14px" }}>
        <label style={{ gridColumn: "1 / -1" }}>Aluno<select required value={studentId} onChange={e=>setStudentId(e.target.value)}>{students.map(s=><option key={s.id} value={s.id}>{s.nome}</option>)}</select></label>
        <label>Data da avaliação<input type="date" required value={date} onChange={e=>setDate(e.target.value)}/></label>
        <label>Peso (kg)<input type="number" min="0" step="0.1" value={weight} onChange={e=>setWeight(e.target.value)} placeholder="Ex.: 78,5"/></label>
        <label>Altura (cm)<input type="number" min="0" step="0.1" value={height} onChange={e=>setHeight(e.target.value)} placeholder="Ex.: 175"/></label>
        <label>Gordura corporal (%)<input type="number" min="0" max="100" step="0.1" value={fat} onChange={e=>setFat(e.target.value)} /></label>
        <label>Massa muscular (kg)<input type="number" min="0" step="0.1" value={muscle} onChange={e=>setMuscle(e.target.value)} /></label>
        <label>Cintura (cm)<input type="number" min="0" step="0.1" value={waist} onChange={e=>setWaist(e.target.value)} /></label>
        <label>Quadril (cm)<input type="number" min="0" step="0.1" value={hip} onChange={e=>setHip(e.target.value)} /></label>
        {bmi && <div style={{ alignSelf: "end", padding: 13, background: "#e7f5eb", borderRadius: 10, marginBottom: 15 }}><small>IMC calculado</small><strong style={{ display: "block", fontSize: 22 }}>{bmi}</strong></div>}
        <label style={{ gridColumn: "1 / -1" }}>Observações<textarea value={notes} onChange={e=>setNotes(e.target.value)} rows={3} placeholder="Anotações da avaliação..."/></label>
        <button className="primary" disabled={busy} style={{ gridColumn: "1 / -1" }}>{busy ? "Salvando..." : "Salvar avaliação"}</button>
      </form>}
      {notice && <p className="notice" role="status">{notice}</p>}
    </section>
    <section className="panel">
      <div className="panel-head"><div><h3>Histórico de avaliações</h3><p>{items.length} registro(s) encontrados.</p></div></div>
      {items.length === 0 ? <div className="empty"><b>O histórico aparecerá aqui</b><p>Registre a primeira avaliação para começar a acompanhar a evolução.</p></div> :
      <div className="student-list">{items.map(item=><article className="student-row" key={item.id} style={{ alignItems: "flex-start" }}>
        <div className="student-avatar">◎</div><div className="student-info"><b>{item.student?.[0]?.nome ?? "Aluno"}</b><small>{new Date(item.data_avaliacao + "T12:00:00").toLocaleDateString("pt-BR")} · {item.peso_kg != null ? item.peso_kg + " kg" : "Peso não informado"} · {item.altura_cm != null ? item.altura_cm + " cm" : "Altura não informada"}</small>
        <small>{item.percentual_gordura != null ? "Gordura: " + item.percentual_gordura + "% · " : ""}{item.massa_muscular_kg != null ? "Massa muscular: " + item.massa_muscular_kg + " kg · " : ""}{item.cintura_cm != null ? "Cintura: " + item.cintura_cm + " cm" : ""}</small>{item.observacoes && <small>{item.observacoes}</small>}</div>
      </article>)}</div>}
    </section>
  </main>;
}
