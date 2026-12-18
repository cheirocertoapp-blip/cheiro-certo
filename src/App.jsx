import { useMemo, useState } from "react";
import { Search, Bell, Target, ExternalLink, SlidersHorizontal, Sparkles, ShieldCheck } from "lucide-react";

const SOURCES = ["Mercado Livre", "Amazon", "Época Cosméticos"];
const money = (n) => Number(n || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export default function App() {
  const [query, setQuery] = useState("");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);
  const [targets, setTargets] = useState(() => {
    try { return JSON.parse(localStorage.getItem("cheiro-certo-targets") || "{}"); }
    catch { return {}; }
  });
  const [drafts, setDrafts] = useState({});

  const savedCount = Object.keys(targets).length;
  const sorted = useMemo(() => [...items].sort((a,b) => a.price - b.price), [items]);

  async function search(e) {
    e?.preventDefault();
    if (!query.trim()) return;
    setLoading(true); setError(""); setSearched(true);
    try {
      const response = await fetch(`/api/mercadolivre-search?q=${encodeURIComponent(query.trim())}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Não foi possível consultar o Mercado Livre.");
      setItems(data.results || []);
      if (!data.results?.length) setError("Nenhum anúncio retornado. Tente outro nome ou marca.");
    } catch (err) {
      setItems([]);
      setError(err.message || "Falha na pesquisa. Tente novamente.");
    } finally { setLoading(false); }
  }

  function saveTarget(item) {
    const value = Number(drafts[item.id]);
    if (!value || value <= 0) { setError("Informe um preço desejado válido."); return; }
    const next = { ...targets, [item.id]: { item, targetPrice: value, createdAt: new Date().toISOString() } };
    setTargets(next);
    localStorage.setItem("cheiro-certo-targets", JSON.stringify(next));
    setDrafts({ ...drafts, [item.id]: "" });
    setError("");
  }

  function removeTarget(id) {
    const next = { ...targets }; delete next[id];
    setTargets(next); localStorage.setItem("cheiro-certo-targets", JSON.stringify(next));
  }

  return <div className="app-shell">
    <header className="topbar">
      <a className="brand" href="#"><span className="brand-mark">CC</span><span>CHEIRO <b>CERTO</b><small>SEU PERFUME NO PREÇO CERTO</small></span></a>
      <div className="top-actions"><span className="source-pill"><span className="pulse"/> 3 fontes planejadas</span><button className="icon-button" aria-label="Alertas"><Bell size={19}/></button></div>
    </header>

    <main>
      <section className="hero">
        <div className="eyebrow"><Sparkles size={15}/> RADAR INTELIGENTE DE PERFUMES</div>
        <h1>Seu próximo perfume.<br/><em>No preço certo.</em></h1>
        <p>Pesquise, compare e defina quanto quer pagar. O Cheiro Certo ajuda você a encontrar a oportunidade.</p>
        <form className="searchbar" onSubmit={search}>
          <Search size={21}/>
          <input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Digite o perfume ou a marca..." aria-label="Pesquisar perfume"/>
          <button type="submit" disabled={loading}>{loading ? "Buscando..." : "Pesquisar"}</button>
        </form>
        <div className="sources">{SOURCES.map((s,i)=><span key={s} className={i===0?"active":""}><i/>{s}{i===0 && <b> PRIORIDADE</b>}</span>)}</div>
      </section>

      <section className="content-grid">
        <div className="main-column">
          <div className="section-heading"><div><span className="kicker">PESQUISA DE PRODUTOS</span><h2>{searched ? "Resultados encontrados" : "Encontre sua próxima fragrância"}</h2></div><span className="result-count">{items.length} anúncios</span></div>
          {error && <div className="notice">{error}</div>}
          {!searched && <div className="empty-state"><div className="bottle">✦</div><h3>Qual perfume está na sua mira?</h3><p>Busque pelo nome, marca ou concentração. Ex.: Sauvage Dior 100 ml.</p></div>}
          {loading && <div className="loading">Consultando anúncios do Mercado Livre...</div>}
          <div className="product-list">
            {sorted.map(item=><article className="product-card" key={item.id}>
              <div className="product-image">{item.thumbnail ? <img src={item.thumbnail} alt={item.title}/> : <span>✦</span>}</div>
              <div className="product-info">
                <span className="store-label">MERCADO LIVRE</span>
                <h3>{item.title}</h3>
                <div className="price">{money(item.price)}</div>
                <div className="seller">{item.condition === "new" ? "Novo" : "Condição não confirmada"}{item.shippingFree ? " · Frete grátis informado" : ""}</div>
                <div className="target-row">
                  <label>Quero pagar até <span>R$</span><input inputMode="decimal" placeholder="Ex.: 250" value={drafts[item.id] || ""} onChange={e=>setDrafts({...drafts,[item.id]:e.target.value})}/></label>
                  <button className="target-button" onClick={()=>saveTarget(item)}><Target size={15}/> Monitorar</button>
                </div>
              </div>
              <a className="open-link" href={item.permalink} target="_blank" rel="noreferrer">Ver anúncio <ExternalLink size={15}/></a>
            </article>)}
          </div>
        </div>

        <aside className="side-column">
          <div className="side-card">
            <div className="side-title"><Target size={18}/><h3>Meus alertas</h3><span>{savedCount}</span></div>
            {savedCount === 0 ? <p className="muted">Você ainda não está monitorando nenhum perfume. Pesquise um produto e defina seu preço desejado.</p> :
              Object.entries(targets).map(([id,t])=><div className="watch-item" key={id}><b>{t.item.title}</b><span>Alvo: {money(t.targetPrice)}</span><button onClick={()=>removeTarget(id)}>Remover</button></div>)}
          </div>
          <div className="trust-card"><ShieldCheck size={22}/><h3>Compra com atenção</h3><p>Vamos priorizar lojas oficiais e vendedores bem avaliados. Confira vendedor, nota fiscal, frete e política de devolução antes de comprar.</p></div>
          <div className="side-card future-card"><SlidersHorizontal size={18}/><h3>Mais fontes em breve</h3><p>Amazon e Época Cosméticos serão adicionadas após configurarmos integrações e fontes de catálogo autorizadas.</p></div>
        </aside>
      </section>
    </main>
    <footer>CHEIRO CERTO <span>·</span> Seu perfume no preço certo.</footer>
  </div>;
}
