"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type Student = { id: string; nome: string; email: string | null; telefone: string | null; objetivo: string | null; status: string; created_at?: string };
type Profile = { nome?: string | null; cor?: string | null; logo_path?: string | null };
type Counts = { plans: number; assessments: number };

function Icon({ name, size = 20 }: { name: string; size?: number }) {
  const common = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true as const };
  const paths: Record<string, React.ReactNode> = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></>,
    dumbbell: <><path d="m6.5 6.5 11 11M4 9l5-5M15 20l5-5M2 11l9-9M13 22l9-9"/><path d="m3 14 7-7m4 10 7-7"/></>,
    chart: <><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-5 5"/></>,
    clipboard: <><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4.5h6a1.5 1.5 0 0 0-1.5-1.5h-3A1.5 1.5 0 0 0 9 4.5ZM9 10h6M9 14h6M9 18h3"/></>,
    settings: <><circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.6a8 8 0 0 1-1.6.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.6-.9l-1.7.6-1.4-2.4 1.4-1.1a7 7 0 0 1 0-1.9l-1.4-1.1 1.4-2.4 1.7.6a8 8 0 0 1 1.6-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.6.9l1.7-.6 1.4 2.4-1.4 1.1a7 7 0 0 1 0 1.9Z"/></>,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6"/></>,
    plus: <path d="M12 5v14M5 12h14"/>,
    search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,
    logout: <><path d="M10 17l5-5-5-5M15 12H3"/><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6"/></>,
    bolt: <path d="m13 2-3 9h7l-6 11 2-9H6l7-11Z"/>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></>,
  };
  return <svg {...common}>{paths[name] ?? paths.grid}</svg>;
}

export default function Dashboard({ user, profile, initialStudents, counts }: {
  user: { id: string; email: string }; profile: Profile | null; initialStudents: Student[]; counts: Counts;
}) {
  const [students, setStudents] = useState(initialStudents);
  const [name, setName] = useState(""); const [email, setEmail] = useState("");
  const [phone, setPhone] = useState(""); const [goal, setGoal] = useState("");
  const [show, setShow] = useState(false); const [busy, setBusy] = useState(false);
  const [query, setQuery] = useState(""); const [notice, setNotice] = useState("");
  const color = profile?.cor || "#37c878";
  const trainerName = profile?.nome || user.email.split("@")[0];
  const active = students.filter(s => s.status === "ativo").length;
  const filtered = useMemo(() => students.filter(s => s.nome.toLowerCase().includes(query.toLowerCase())), [students, query]);
  async function add(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setNotice("");
    const supabase = createClient();
    const { data, error } = await supabase.from("students").insert({ trainer_id: user.id, nome: name.trim(), email: email || null, telefone: phone || null, objetivo: goal || null }).select("*").single();
    setBusy(false);
    if (error) { setNotice("Não foi possível cadastrar: " + error.message); return; }
    setStudents(current => [data, ...current]); setName(""); setEmail(""); setPhone(""); setGoal(""); setShow(false); setNotice("Aluno cadastrado com sucesso.");
  }
  async function logout() { const supabase = createClient(); await supabase.auth.signOut(); window.location.href = "/"; }
  const firstName = trainerName.trim().split(" ")[0];
  return <main className="fp-shell" style={{ "--fp-accent": color } as React.CSSProperties}>
    <aside className="fp-sidebar">
      <Link href="/painel" className="fp-brand"><span className="fp-brand-icon">F<span>P</span></span><span>fit<span>personal</span><small>TRAINER STUDIO</small></span></Link>
      <div className="fp-menu-label">MENU PRINCIPAL</div>
      <nav className="fp-nav" aria-label="Navegação principal">
        <Link href="/painel" className="fp-nav-item selected" aria-current="page"><Icon name="grid"/><span>Visão geral</span></Link>
        <a href="#alunos" className="fp-nav-item"><Icon name="users"/><span>Meus alunos</span><span className="fp-nav-count">{students.length}</span></a>
        <Link href="/treinos" className="fp-nav-item"><Icon name="dumbbell"/><span>Treinos</span><span className="fp-nav-arrow">↗</span></Link>
        <Link href="/avaliacoes" className="fp-nav-item"><Icon name="clipboard"/><span>Avaliações</span><span className="fp-nav-arrow">↗</span></Link>
        <a href="#evolucao" className="fp-nav-item"><Icon name="chart"/><span>Evolução</span></a>
      </nav>
      <div className="fp-nav-caption">SEU ESPAÇO DE TRABALHO</div>
      <div className="fp-sidebar-bottom">
        <div className="fp-help-card"><span className="fp-help-orb"><Icon name="bolt" size={17}/></span><b>Seu próximo nível</b><p>Organize seus alunos e acompanhe cada conquista.</p><span className="fp-help-line"><i/></span></div>
        <button className="fp-logout" onClick={logout}><Icon name="logout" size={18}/>Sair da conta</button>
        <div className="fp-user-mini"><div className="fp-user-avatar">{trainerName[0]?.toUpperCase()}</div><div><b>{trainerName}</b><small>Personal trainer</small></div><span className="fp-online-dot"/></div>
      </div>
    </aside>
    <section className="fp-content">
      <header className="fp-topbar"><div className="fp-breadcrumb">Workspace <span>/</span> <b>Visão geral</b></div><div className="fp-top-actions"><span className="fp-live"><i/> SISTEMA ONLINE</span><div className="fp-top-avatar">{trainerName[0]?.toUpperCase()}</div></div></header>
      <div className="fp-page">
        <section className="fp-greeting"><div><span className="fp-kicker">SEU PAINEL DE PERFORMANCE</span><h1>Bom dia, {firstName} <span>✦</span></h1><p>Seu trabalho transforma vidas. Vamos acompanhar os resultados de hoje?</p></div><button className="fp-primary" onClick={()=>setShow(true)}><Icon name="plus" size={18}/> Novo aluno</button></section>
        <section className="fp-hero">
          <div className="fp-hero-copy"><span className="fp-hero-tag"><Icon name="bolt" size={14}/> PERFORMANCE EM FOCO</span><h2>Treino inteligente.<br/><em>Resultados extraordinários.</em></h2><p>Tenha seus alunos, treinos e avaliações organizados em um só lugar.</p><Link href="/treinos" className="fp-hero-link">Explorar treinos <Icon name="arrow" size={17}/></Link></div>
          <div className="fp-hero-art" aria-hidden="true"><div className="fp-art-ring ring-one"/><div className="fp-art-ring ring-two"/><div className="fp-art-glow"/><svg viewBox="0 0 360 230" role="img"><defs><linearGradient id="bar" x1="0" x2="1"><stop stopColor="#9bf4be"/><stop offset="1" stopColor="#2ab96d"/></linearGradient></defs><path d="M80 184c22-58 48-86 91-86s73 28 109 86" fill="none" stroke="#8ceab0" strokeWidth="3" strokeDasharray="5 8" opacity=".5"/><circle cx="180" cy="66" r="28" fill="#c8f9d8"/><path d="M139 183c1-41 18-66 41-66s40 25 41 66" fill="#a6f1c2"/><path d="M153 130 111 163l-14-12 44-45M207 130l42 33 14-12-44-45" fill="none" stroke="#a6f1c2" strokeWidth="17" strokeLinecap="round"/><path d="m95 151-17-14m182 14 17-14" stroke="#d8ffe5" strokeWidth="12" strokeLinecap="round"/><path d="M161 184v28m38-28v28" stroke="#c8f9d8" strokeWidth="15" strokeLinecap="round"/><rect x="33" y="42" width="72" height="42" rx="12" fill="#fff" opacity=".12"/><path d="m50 64 10 9 22-24" fill="none" stroke="#b6f6cc" strokeWidth="4" strokeLinecap="round"/><rect x="256" y="35" width="76" height="50" rx="13" fill="#fff" opacity=".12"/><path d="M270 68V55m13 13V47m13 21V39" stroke="#b6f6cc" strokeWidth="5" strokeLinecap="round"/></svg><div className="fp-art-caption"><span>✦</span><div><b>EVOLUÇÃO CONSTANTE</b><small>Um passo de cada vez.</small></div></div></div>
        </section>
        <div className="fp-section-heading"><div><span className="fp-kicker">VISÃO GERAL</span><h2>Resumo da sua operação</h2></div><span className="fp-updated"><Icon name="calendar" size={15}/> Atualizado agora</span></div>
        <section className="fp-stats">
          <article className="fp-stat-card"><div className="fp-stat-top"><span className="fp-stat-icon mint"><Icon name="users"/></span><span className="fp-stat-label">CARTEIRA</span></div><strong>{students.length}</strong><p>Alunos cadastrados</p><div className="fp-stat-foot"><span className="fp-dot mint-dot"/>Sua base de alunos</div></article>
          <article className="fp-stat-card"><div className="fp-stat-top"><span className="fp-stat-icon blue"><Icon name="bolt"/></span><span className="fp-stat-label">ATIVOS</span></div><strong>{active}</strong><p>Em acompanhamento</p><div className="fp-stat-foot"><span className="fp-dot blue-dot"/>Alunos em movimento</div></article>
          <article className="fp-stat-card"><div className="fp-stat-top"><span className="fp-stat-icon violet"><Icon name="dumbbell"/></span><span className="fp-stat-label">TREINAMENTO</span></div><strong>{counts.plans}</strong><p>Planos de treino</p><div className="fp-stat-foot"><span className="fp-dot violet-dot"/>Programas cadastrados</div></article>
          <article className="fp-stat-card"><div className="fp-stat-top"><span className="fp-stat-icon orange"><Icon name="clipboard"/></span><span className="fp-stat-label">AVALIAÇÕES</span></div><strong>{counts.assessments}</strong><p>Avaliações registradas</p><div className="fp-stat-foot"><span className="fp-dot orange-dot"/>Histórico físico</div></article>
        </section>
        <section className="fp-lower-grid">
          <div className="fp-panel" id="alunos"><div className="fp-panel-head"><div><span className="fp-kicker">RELACIONAMENTO</span><h3>Seus alunos</h3><p>Uma visão rápida da sua carteira.</p></div><div className="fp-panel-tools"><label className="fp-search"><Icon name="search" size={17}/><input placeholder="Buscar aluno..." value={query} onChange={e=>setQuery(e.target.value)}/></label><button className="fp-icon-button" onClick={()=>setShow(true)} aria-label="Adicionar aluno"><Icon name="plus"/></button></div></div>
            {filtered.length===0?<div className="fp-empty"><div className="fp-empty-art"><Icon name="users" size={30}/></div><b>{query?"Nenhum aluno encontrado":"Sua jornada começa aqui"}</b><p>{query?"Tente buscar por outro nome.":"Cadastre seu primeiro aluno e comece a acompanhar sua evolução."}</p>{!query&&<button className="fp-primary" onClick={()=>setShow(true)}><Icon name="plus" size={17}/> Cadastrar primeiro aluno</button>}</div>:<div className="fp-student-list">{filtered.slice(0,6).map((s,i)=><div className="fp-student-row" key={s.id}><div className={"fp-student-avatar avatar-"+(i%5)}>{s.nome[0]?.toUpperCase()}</div><div className="fp-student-data"><b>{s.nome}</b><small>{s.objetivo||s.email||s.telefone||"Objetivo não informado"}</small></div><span className={s.status==="ativo"?"fp-status active":"fp-status"}>{s.status==="ativo"?"Ativo":s.status}</span></div>)}</div>}
            {students.length>6&&<div className="fp-panel-footer"><span>Exibindo {Math.min(filtered.length,6)} de {filtered.length} resultados</span><a href="#alunos" onClick={()=>setQuery("")}>Ver todos <Icon name="arrow" size={15}/></a></div>}
          </div>
          <div className="fp-quick-column"><div className="fp-panel fp-shortcuts"><span className="fp-kicker">ACESSO RÁPIDO</span><h3>O que vamos fazer?</h3><Link href="/treinos" className="fp-shortcut"><span className="shortcut-icon mint"><Icon name="dumbbell"/></span><span><b>Montar um treino</b><small>Crie planos personalizados</small></span><Icon name="arrow" size={17}/></Link><Link href="/avaliacoes" className="fp-shortcut"><span className="shortcut-icon orange"><Icon name="clipboard"/></span><span><b>Nova avaliação</b><small>Registre medidas e evolução</small></span><Icon name="arrow" size={17}/></Link><button className="fp-shortcut" onClick={()=>setShow(true)}><span className="shortcut-icon blue"><Icon name="users"/></span><span><b>Adicionar aluno</b><small>Amplie sua carteira</small></span><Icon name="arrow" size={17}/></button></div>
            <div className="fp-tip-card"><div className="fp-tip-icon">✦</div><span className="fp-kicker">DICA DO PERSONAL</span><h3>Consistência gera resultado.</h3><p>Registre as avaliações regularmente para visualizar a evolução de cada aluno.</p><Link href="/avaliacoes">Ir para avaliações <Icon name="arrow" size={15}/></Link><div className="fp-tip-decoration">✳</div></div>
          </div>
        </section>
        {notice&&<div className="fp-notice" role="status">{notice}</div>}
        <footer className="fp-footer">FITPERSONAL <span>•</span> TRAINER STUDIO <span className="fp-footer-right">Feito para evoluir.</span></footer>
      </div>
    </section>
    {show&&<div className="fp-modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setShow(false)}}><form className="fp-modal" onSubmit={add}><button type="button" className="fp-modal-close" onClick={()=>setShow(false)}>×</button><span className="fp-kicker">NOVA MATRÍCULA</span><h2>Vamos adicionar um aluno.</h2><p>Preencha os dados para iniciar o acompanhamento.</p><label>Nome completo<input required value={name} onChange={e=>setName(e.target.value)} placeholder="Nome do aluno"/></label><label>E-mail<input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="aluno@email.com"/></label><label>Telefone<input value={phone} onChange={e=>setPhone(e.target.value)} placeholder="(00) 00000-0000"/></label><label>Objetivo principal<input value={goal} onChange={e=>setGoal(e.target.value)} placeholder="Ex.: hipertrofia, emagrecimento"/></label><button className="fp-primary fp-submit" disabled={busy}>{busy?"Salvando...":"Salvar aluno"}</button></form></div>}
  </main>;
}
