"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type ExerciseRow = {
  id: string;
  exercise_id?: string | null;
  nome_exercicio: string;
  series: number;
  repeticoes: string;
  carga: string | null;
  descanso_segundos: number | null;
  observacoes: string | null;
  ordem: number;
  video_url?: string | null;
};

export default function WorkoutDetail({
  userId,
  plan,
  initialItems,
}: {
  userId: string;
  plan: { id: string; nome: string; descricao: string | null; studentName: string };
  initialItems: ExerciseRow[];
}) {
  const [items, setItems] = useState(initialItems);
  const [exercise, setExercise] = useState("");
  const [muscle, setMuscle] = useState("");
  const [equipment, setEquipment] = useState("");
  const [instructions, setInstructions] = useState("");
  const [video, setVideo] = useState("");
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreview, setVideoPreview] = useState("");
  const [sets, setSets] = useState("3");
  const [reps, setReps] = useState("12");
  const [load, setLoad] = useState("");
  const [rest, setRest] = useState("60");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [deletingVideoId, setDeletingVideoId] = useState<string | null>(null);

  async function deleteExerciseVideo(item: ExerciseRow) {
    if (!item.exercise_id || !item.video_url) return;
    if (!window.confirm("Deseja realmente excluir o vídeo deste exercício?")) return;
    setDeletingVideoId(item.id);
    setNotice("");
    const supabase = createClient();
    const { error } = await supabase
      .from("exercises")
      .update({ video_url: null })
      .eq("id", item.exercise_id)
      .eq("trainer_id", userId);
    if (error) {
      setNotice("Não foi possível excluir o vídeo: " + error.message);
      setDeletingVideoId(null);
      return;
    }
    const marker = "/storage/v1/object/public/workout-videos/";
    const markerIndex = item.video_url.indexOf(marker);
    if (markerIndex >= 0) {
      const storagePath = decodeURIComponent(item.video_url.slice(markerIndex + marker.length).split("?")[0]);
      const { error: storageError } = await supabase.storage.from("workout-videos").remove([storagePath]);
      if (storageError) {
        setNotice("O vídeo foi desvinculado do exercício, mas não foi possível apagar o arquivo: " + storageError.message);
      } else {
        setNotice("Vídeo excluído com sucesso. Você pode adicionar outro quando quiser.");
      }
    } else {
      setNotice("Vídeo removido do exercício. Você pode adicionar outro quando quiser.");
    }
    setItems((current) => current.map((entry) => entry.id === item.id ? { ...entry, video_url: null } : entry));
    setDeletingVideoId(null);
  }

  async function addExercise(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setNotice("");
    const supabase = createClient();
    let uploadedVideoUrl: string | null = null;
    if (videoFile) {
      const extension = videoFile.name.split(".").pop()?.toLowerCase() || "mp4";
      const path = userId + "/" + crypto.randomUUID() + "." + extension;
      const { error: uploadError } = await supabase.storage.from("workout-videos").upload(path, videoFile, { contentType: videoFile.type, upsert: false });
      if (uploadError) { setBusy(false); setNotice("Não foi possível enviar o vídeo: " + uploadError.message); return; }
      uploadedVideoUrl = supabase.storage.from("workout-videos").getPublicUrl(path).data.publicUrl;
    }
    const { data: savedExercise, error: exerciseError } = await supabase
      .from("exercises")
      .insert({
        trainer_id: userId,
        nome: exercise.trim(),
        grupo_muscular: muscle.trim() || null,
        equipamento: equipment.trim() || null,
        instrucoes: instructions.trim() || null,
        video_url: uploadedVideoUrl || video.trim() || null,
      })
      .select("id")
      .single();

    if (exerciseError || !savedExercise) {
      setBusy(false);
      setNotice("Não foi possível cadastrar o exercício: " + (exerciseError?.message ?? "erro desconhecido"));
      return;
    }

    const { data: item, error: itemError } = await supabase
      .from("workout_items")
      .insert({
        trainer_id: userId,
        workout_plan_id: plan.id,
        exercise_id: savedExercise.id,
        nome_exercicio: exercise.trim(),
        series: Number(sets),
        repeticoes: reps.trim(),
        carga: load.trim() || null,
        descanso_segundos: rest ? Number(rest) : null,
        observacoes: notes.trim() || null,
        ordem: items.length,
      })
      .select("id,exercise_id,nome_exercicio,series,repeticoes,carga,descanso_segundos,observacoes,ordem")
      .single();

    setBusy(false);
    if (itemError) {
      setNotice("O exercício foi criado, mas não entrou no plano: " + itemError.message);
      return;
    }
    setItems((current) => [...current, { ...(item as ExerciseRow), exercise_id: savedExercise.id, video_url: uploadedVideoUrl || video.trim() || null }]);
    setExercise("");
    setMuscle("");
    setEquipment("");
    setInstructions("");
    setVideo("");
    setVideoFile(null);
    setVideoPreview("");
    setSets("3");
    setReps("12");
    setLoad("");
    setRest("60");
    setNotes("");
    setNotice("Exercício adicionado ao plano.");
  }

  return (
    <main className="main-area" style={{ minHeight: "100vh", padding: "32px", background: "#f7f9fc" }}>
      <header className="topbar" style={{ marginBottom: 28 }}>
        <div>
          <span className="eyebrow">PROGRAMA DE TREINAMENTO · {plan.studentName}</span>
          <h2>{plan.nome}</h2>
          <p className="muted">{plan.descricao || "Monte a sequência de exercícios deste aluno."}</p>
        </div>
        <Link href="/treinos" className="primary" style={{ textDecoration: "none" }}>Voltar aos planos</Link>
      </header>

      <section className="panel" style={{ maxWidth: 850, marginBottom: 24 }}>
        <div className="panel-head"><div><h3>Adicionar exercício</h3><p>Cadastre o movimento e defina séries, repetições, carga e descanso.</p></div></div>
        <form onSubmit={addExercise} style={{ display: "grid", gap: 14 }}>
          <label>Nome do exercício<input required value={exercise} onChange={(e) => setExercise(e.target.value)} placeholder="Ex.: Supino reto com barra" /></label>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 12 }}>
            <label>Grupo muscular<input value={muscle} onChange={(e) => setMuscle(e.target.value)} placeholder="Peitoral" /></label>
            <label>Equipamento<input value={equipment} onChange={(e) => setEquipment(e.target.value)} placeholder="Barra, halteres, máquina..." /></label>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(110px,1fr))", gap: 12 }}>
            <label>Séries<input type="number" min="1" max="20" required value={sets} onChange={(e) => setSets(e.target.value)} /></label>
            <label>Repetições<input required value={reps} onChange={(e) => setReps(e.target.value)} placeholder="Ex.: 8–12" /></label>
            <label>Carga<input value={load} onChange={(e) => setLoad(e.target.value)} placeholder="Ex.: 20 kg" /></label>
            <label>Descanso (seg.)<input type="number" min="0" value={rest} onChange={(e) => setRest(e.target.value)} /></label>
          </div>
          <label>Instruções de execução<textarea rows={2} value={instructions} onChange={(e) => setInstructions(e.target.value)} placeholder="Orientações para execução correta..." /></label>
          <div style={{display:"grid",gap:9}}><label>Vídeo demonstrativo do exercício<input type="file" accept="video/mp4,video/webm,video/quicktime,video/x-m4v,video/3gpp" onChange={(e) => { const file=e.target.files?.[0]??null; if(file && file.size>100*1024*1024){setNotice("O vídeo deve ter no máximo 100 MB.");e.currentTarget.value="";return;} setVideoFile(file); setVideoPreview(file?URL.createObjectURL(file):""); setVideo(""); }} /></label><small style={{color:"#78847d"}}>Escolha um vídeo da galeria do celular (MP4, MOV ou WebM; até 100 MB).</small>{videoPreview && <video src={videoPreview} controls playsInline style={{width:"100%",maxWidth:360,borderRadius:12,background:"#101a14"}} />}<label>Ou cole um link de vídeo<input type="url" value={video} onChange={(e) => {setVideo(e.target.value);if(e.target.value){setVideoFile(null);setVideoPreview("");}}} placeholder="https://youtube.com/..." /></label></div>
          <label>Observações para o aluno<textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Ex.: controlar a descida, manter postura..." /></label>
          <button className="primary" disabled={busy}>{busy ? "Salvando..." : "Adicionar exercício ao treino"}</button>
        </form>
        {notice && <p className="notice" role="status">{notice}</p>}
      </section>

      <section className="panel">
        <div className="panel-head"><div><h3>Exercícios do plano</h3><p>{items.length} exercício(s) cadastrados.</p></div></div>
        {items.length === 0 ? (
          <div className="empty"><b>Seu treino ainda está vazio</b><p>Adicione o primeiro exercício no formulário acima.</p></div>
        ) : (
          <div className="student-list">
            {items.map((item, index) => (
              <article className="student-row" key={item.id}>
                <div className="student-avatar">{index + 1}</div>
                <div className="student-info">
                  <b>{item.nome_exercicio}</b>
                  <small>{item.series} séries × {item.repeticoes} repetições · {item.carga || "Carga livre"} · {item.descanso_segundos ?? 0}s descanso</small>
                  {item.observacoes && <small>{item.observacoes}</small>}{item.video_url && <div style={{display:"flex",flexWrap:"wrap",alignItems:"center",gap:12,marginTop:6}}><a href={item.video_url} target="_blank" rel="noreferrer" style={{fontSize:11,color:"#16803c",fontWeight:700}}>▶ Assistir vídeo demonstrativo</a><button type="button" onClick={() => deleteExerciseVideo(item)} disabled={deletingVideoId === item.id} style={{border:"1px solid #fecaca",background:"#fff5f5",color:"#b42318",borderRadius:8,padding:"6px 10px",fontSize:11,fontWeight:700,cursor:"pointer"}}>{deletingVideoId === item.id ? "Excluindo..." : "Excluir vídeo"}</button></div>}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
