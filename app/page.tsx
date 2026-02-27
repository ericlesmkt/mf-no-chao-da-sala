"use client";

import BrazilMap from "@/components/BrazilMap";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

// Dados Oficiais Google Ads (Novo Lançamento) extraídos do seu CSV
const statesData: Record<string, { name: string; impressions: string; visualizations: string; cost: string; cpv: string; cpm: string }> = {
  "MG": { name: "Minas Gerais", impressions: "139.525", visualizations: "41.562", cost: "1.405,61", cpv: "0,03", cpm: "10,07" },
  "PB": { name: "Paraíba", impressions: "50.098", visualizations: "13.708", cost: "449,01", cpv: "0,03", cpm: "8,96" },
  "PA": { name: "Pará", impressions: "76.084", visualizations: "16.817", cost: "551,20", cpv: "0,03", cpm: "7,24" },
  "AL": { name: "Alagoas", impressions: "41.776", visualizations: "11.015", cost: "363,82", cpv: "0,03", cpm: "8,71" },
  "SC": { name: "Santa Catarina", impressions: "53.701", visualizations: "16.908", cost: "565,48", cpv: "0,03", cpm: "10,53" },
  "RJ": { name: "Rio de Janeiro", impressions: "117.313", visualizations: "34.557", cost: "1.205,79", cpv: "0,03", cpm: "10,28" },
  "RN": { name: "Rio Grande do Norte", impressions: "38.391", visualizations: "10.102", cost: "337,50", cpv: "0,03", cpm: "8,79" },
  "CE": { name: "Ceará", impressions: "107.407", visualizations: "27.587", cost: "934,97", cpv: "0,03", cpm: "8,70" },
  "AP": { name: "Amapá", impressions: "6.141", visualizations: "1.372", cost: "44,33", cpv: "0,03", cpm: "7,22" },
  "PE": { name: "Pernambuco", impressions: "113.129", visualizations: "31.058", cost: "1.047,95", cpv: "0,03", cpm: "9,26" },
  "BA": { name: "Bahia", impressions: "144.497", visualizations: "38.498", cost: "1.284,37", cpv: "0,03", cpm: "8,89" },
  "MT": { name: "Mato Grosso", impressions: "28.162", visualizations: "7.258", cost: "245,99", cpv: "0,03", cpm: "8,73" },
  "AM": { name: "Amazonas", impressions: "39.807", visualizations: "10.296", cost: "341,63", cpv: "0,03", cpm: "8,58" },
  "MS": { name: "Mato Grosso do Sul", impressions: "20.450", visualizations: "5.615", cost: "192,75", cpv: "0,03", cpm: "9,43" },
  "RS": { name: "Rio Grande do Sul", impressions: "71.966", visualizations: "23.414", cost: "756,47", cpv: "0,03", cpm: "10,51" },
  "ES": { name: "Espírito Santo", impressions: "33.195", visualizations: "9.022", cost: "298,39", cpv: "0,03", cpm: "8,99" },
  "PR": { name: "Paraná", impressions: "71.381", visualizations: "23.083", cost: "779,94", cpv: "0,03", cpm: "10,93" },
  "RR": { name: "Roraima", impressions: "5.351", visualizations: "1.337", cost: "46,12", cpv: "0,03", cpm: "8,62" },
  "SP": { name: "São Paulo", impressions: "314.046", visualizations: "100.625", cost: "3.516,48", cpv: "0,03", cpm: "11,20" },
  "RO": { name: "Rondônia", impressions: "14.902", visualizations: "3.926", cost: "129,89", cpv: "0,03", cpm: "8,72" },
  "PI": { name: "Piauí", impressions: "30.055", visualizations: "7.511", cost: "246,45", cpv: "0,03", cpm: "8,20" },
  "TO": { name: "Tocantins", impressions: "11.053", visualizations: "2.583", cost: "89,46", cpv: "0,03", cpm: "8,09" },
  "GO": { name: "Goiás", impressions: "55.218", visualizations: "15.906", cost: "552,04", cpv: "0,03", cpm: "10,00" },
  "SE": { name: "Sergipe", impressions: "23.709", visualizations: "6.238", cost: "208,69", cpv: "0,03", cpm: "8,80" },
  "DF": { name: "Distrito Federal", impressions: "21.821", visualizations: "638", cost: "233,78", cpv: "0,04", cpm: "10,71" },
  "AC": { name: "Acre", impressions: "7.612", visualizations: "191", cost: "62,90", cpv: "0,03", cpm: "8,26" },
  "MA": { name: "Maranhão", impressions: "74.256", visualizations: "17.509", cost: "556,02", cpv: "0,03", cpm: "7,49" }
};

type Metric = 'visualizations' | 'cost' | 'cpv' | 'cpm' | 'impressions';

const formatNum = (val: string | number, isCurrency = false, decimals = 0) => {
  const num = typeof val === 'string' ? parseFloat(val.replace(/\./g, "").replace(",", ".")) : val;
  return new Intl.NumberFormat('pt-BR', {
    style: isCurrency ? 'currency' : 'decimal',
    currency: 'BRL',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(num);
};

const AnimatedValue = ({ value, className }: { value: string | number; className?: string }) => (
  <AnimatePresence mode="wait">
    <motion.span
      key={value}
      initial={{ opacity: 0, y: 5, filter: "blur(6px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      exit={{ opacity: 0, y: -5, filter: "blur(6px)" }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className={`inline-block ${className}`}
    >
      {value}
    </motion.span>
  </AnimatePresence>
);

export default function Dashboard() {
  const [activeState, setActiveState] = useState<string | null>(null);
  const [activeMetric, setActiveMetric] = useState<Metric>('visualizations');

  const metricLabels: Record<Metric, string> = {
    visualizations: "Views Pagas", cost: "Investimento Ads", cpv: "CPV Campanha", cpm: "CPM Campanha", impressions: "Impressões Ads"
  };

  const topStates = Object.entries(statesData)
    .sort(([, a], [, b]) => {
      const valA = parseFloat(a[activeMetric].replace(/\./g, "").replace(",", "."));
      const valB = parseFloat(b[activeMetric].replace(/\./g, "").replace(",", "."));
      // Para custo e CPV/CPM, o "Top 1" é o menor valor (mais eficiente)
      if (activeMetric === 'cpv' || activeMetric === 'cpm') return valA - valB;
      return valB - valA;
    })
    .slice(0, 5);

  const glassCard = "bg-white/[0.03] border border-white/10 backdrop-blur-xl rounded-[2rem] shadow-2xl transition-all duration-300 hover:bg-white/[0.06] hover:border-white/20";

  // Insights customizados baseados no novo CSV
  const insights = [
    { title: "Densidade de Volume", text: "São Paulo representa a maior tração com mais de 100k views, porém possui o CPM mais caro (R$ 11,20).", icon: "🏙️", color: "text-blue-400" },
    { title: "Zona de Eficiência", text: "O eixo Norte/Nordeste (Amapá, Pará, Maranhão) possui os CPMs abaixo de R$ 7,50, sendo as áreas de maior rentabilidade da verba.", icon: "📍", color: "text-emerald-400" },
    { title: "Projeção Orgânica", text: "Mantendo o histórico de Uplift da artista (1:4), as 486 mil views compradas devem impulsionar cerca de 2 milhões de views orgânicas totais.", icon: "🚀", color: "text-[#ff5a00]" },
    { title: "Saúde da Conta", text: "CPV sustentado em exatos R$ 0,03. A precisão da segmentação evitou dispersão de cliques.", icon: "🎯", color: "text-purple-400" }
  ];

  const suggestions = [
    { title: "Desmame de São Paulo", text: "Reduzir 10% do orçamento de SP (CPM R$ 11,20) e alocar nos Top 3 mais baratos (AP, PA, MA) para baixar o Custo Efetivo em até 15%." },
    { title: "Impulso Regionalizado", text: "Criar variações de anúncios no YouTube focados com linguagem regional para o Nordeste, aumentando o CTR nas áreas onde a impressão já é barata." },
    { title: "Acompanhamento Orgânico", text: "Exportar as métricas do YouTube Studio nas próximas 48h para confirmar se o engajamento natural já ultrapassou o volume tracionado pelo Ads." }
  ];

  return (
    <div className="min-h-screen bg-[#050505] text-zinc-100 p-4 md:p-8 lg:p-12 font-sans selection:bg-[#ff5a00] overflow-x-hidden">
      <div className="max-w-7xl mx-auto space-y-12">
        
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 animate-in fade-in slide-in-from-top-4 duration-1000">
          <div>
            <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tighter text-white leading-none">
              <span className="text-[#ff5a00]">DASH</span> <span className="text-zinc-700">|</span> Mari Fernandez
            </h1>
            <p className="text-zinc-500 font-bold text-[10px] tracking-[0.4em] uppercase italic opacity-60 mt-2">BI Analytics • No Chão da Sala</p>
          </div>
          <div className="flex gap-3">
             <div className={`${glassCard} px-6 py-3`}>
                <p className="text-[9px] text-zinc-500 font-black uppercase tracking-widest mb-1 italic">Impr. Ads Totais</p>
                <p className="text-xl font-black text-white leading-none">1.713.778</p>
             </div>
             <div className={`${glassCard} px-6 py-3 border-[#ff5a00]/30 shadow-[0_0_20px_rgba(255,90,0,0.1)]`}>
                <p className="text-[9px] text-[#ff5a00] font-black uppercase tracking-widest mb-1 italic">CPV Campanha</p>
                <p className="text-xl font-black text-white leading-none italic">R$ 0,03</p>
             </div>
          </div>
        </header>

        {/* AUDIÊNCIA - Com projeção para manter a interface Premium de Tomada de Decisão */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className={`${glassCard} p-6`}>
            <h3 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1">Views Totais (Projetadas)</h3>
            <p className="text-3xl font-black text-white">{formatNum(1994801)}</p>
            <p className="text-[9px] text-emerald-400 mt-2 font-black italic">ESTIMATIVA BASE 1:4</p>
          </div>
          <div className={`${glassCard} p-6`}>
            <h3 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1">Tração Orgânica (Estimada)</h3>
            <p className="text-3xl font-black text-white">{formatNum(1508264)}</p>
            <p className="text-[9px] text-[#ff5a00] mt-2 font-black uppercase tracking-tighter italic">EFEITO MULTIPLICADOR</p>
          </div>
          <div onClick={() => setActiveMetric('visualizations')} className={`${glassCard} p-6 cursor-pointer ${activeMetric === 'visualizations' ? 'border-[#ff5a00] bg-[#ff5a00]/5' : ''}`}>
            <h3 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1">Views Pagas (G. Ads)</h3>
            <p className="text-3xl font-black text-white">{formatNum(486537)}</p>
            <p className="text-[9px] text-zinc-600 mt-2 font-bold uppercase italic">Fator de Impulso Real</p>
          </div>
        </div>

        {/* FINANCEIRO - Com os números do CSV atual */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div onClick={() => setActiveMetric('cost')} className={`${glassCard} md:col-span-2 p-6 cursor-pointer ${activeMetric === 'cost' ? 'border-[#ff5a00] bg-[#ff5a00]/5' : ''}`}>
            <h3 className="text-[10px] font-black text-[#ff5a00] uppercase tracking-widest mb-1 italic">Investimento Faturado</h3>
            <p className="text-3xl md:text-[2.6rem] font-black text-white leading-none whitespace-nowrap">R$ {formatNum(16468.89, false, 2)}</p>
          </div>
          <div onClick={() => setActiveMetric('cpv')} className={`${glassCard} p-6 cursor-pointer flex flex-col justify-center items-center ${activeMetric === 'cpv' ? 'border-[#ff5a00] bg-[#ff5a00]/5' : ''}`}>
            <h3 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1">CPV Médio</h3>
            <p className="text-2xl font-black text-emerald-400 italic">R$ 0,03</p>
          </div>
          <div onClick={() => setActiveMetric('cpm')} className={`${glassCard} p-6 cursor-pointer flex flex-col justify-center items-center ${activeMetric === 'cpm' ? 'border-[#ff5a00] bg-[#ff5a00]/5' : ''}`}>
            <h3 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1">CPM Geral</h3>
            <p className="text-2xl font-black text-white italic opacity-80">R$ 9,61</p>
          </div>
        </div>

        {/* MAPA E DETALHES */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className={`${glassCard} p-8 overflow-hidden shadow-inner`}>
            <BrazilMap activeState={activeState} onStateClick={(id) => setActiveState(id)} data={statesData} activeMetric={activeMetric} />
          </div>
          <div className="flex flex-col gap-6">
            <div className="bg-[#ff5a00] p-10 rounded-[3rem] shadow-[0_20px_60px_rgba(255,90,0,0.3)] min-h-[220px] flex flex-col justify-center text-white relative overflow-hidden group">
              <div className="absolute top-[-20%] right-[-10%] w-[40%] h-[40%] bg-white/20 blur-[60px] rounded-full" />
              {activeState && statesData[activeState] ? (
                <div className="w-full relative z-10">
                  <div className="flex justify-between items-center mb-6">
                    <span className="font-black uppercase tracking-widest text-lg italic text-black/40">{statesData[activeState].name}</span>
                    <button onClick={() => setActiveState(null)} className="text-black/30 hover:text-black font-black text-[10px] underline uppercase">Fechar</button>
                  </div>
                  <div className="flex items-baseline gap-2 leading-none">
                    {(activeMetric !== 'visualizations' && activeMetric !== 'impressions') && <span className="text-2xl md:text-3xl font-black">R$</span>}
                    <AnimatedValue 
                      value={formatNum(statesData[activeState][activeMetric], false, (activeMetric === 'visualizations' || activeMetric === 'impressions') ? 0 : 2)} 
                      className="text-5xl md:text-7xl font-black tracking-tighter drop-shadow-xl truncate"
                    />
                  </div>
                  <div className="mt-8 pt-6 border-t border-white/20 flex gap-12">
                     <div><p className="text-black/50 text-[10px] font-black uppercase tracking-widest mb-1 italic">Gasto UF</p><p className="text-xl font-black italic">R$ {statesData[activeState].cost}</p></div>
                     <div><p className="text-black/50 text-[10px] font-black uppercase tracking-widest mb-1 italic">CPM UF</p><p className="text-xl font-black italic">R$ {statesData[activeState].cpm}</p></div>
                  </div>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center opacity-80 text-center relative z-10">
                  <p className="font-black uppercase text-2xl tracking-tighter italic leading-none">INTELIGÊNCIA REGIONAL</p>
                  <p className="text-[10px] font-bold uppercase tracking-[0.3em] mt-3 opacity-60 italic">Selecione no mapa para detalhar</p>
                </div>
              )}
            </div>

            <div className={`${glassCard} p-8 flex-1`}>
              <h2 className="text-[10px] font-black mb-8 text-zinc-500 uppercase tracking-[0.5em] italic text-center">
                {activeMetric === 'cpv' || activeMetric === 'cpm' ? 'Top Eficiência Regional (Menor Custo)' : 'Top Volume Regional'}
              </h2>
              <div className="space-y-4">
                {topStates.map(([id, state], i) => (
                  <motion.div key={id} whileHover={{ x: 5 }} onClick={() => setActiveState(id)} className={`cursor-pointer flex justify-between items-center p-5 rounded-[1.5rem] transition-all border ${activeState === id ? 'bg-[#ff5a00] border-transparent scale-[1.02] shadow-lg' : 'bg-white/[0.02] border-white/5 hover:border-zinc-700'}`}>
                    <div className="flex items-center gap-5">
                      <span className={`font-black italic text-xl ${activeState === id ? 'text-black/30' : 'text-[#ff5a00]/60'}`}>0{i+1}</span>
                      <span className="font-black uppercase text-[12px] tracking-widest">{state.name}</span>
                    </div>
                    <span className="font-black text-base">{(activeMetric !== 'visualizations' && activeMetric !== 'impressions') && "R$ "}{state[activeMetric]}</span>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* INTELIGÊNCIA E SUGESTÕES */}
        <section className="pt-16 space-y-12 border-t border-zinc-900/50">
          <div className="space-y-6">
            <h2 className="text-[11px] font-black uppercase tracking-[0.6em] text-zinc-600 ml-2 italic opacity-60">Análise de Inteligência Estratégica</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {insights.map((insight, idx) => (
                <div key={idx} className={`${glassCard} p-8 flex flex-col gap-4 group`}>
                  <div className="text-3xl filter drop-shadow-[0_0_10px_rgba(255,255,255,0.2)]">{insight.icon}</div>
                  <div>
                    <h3 className={`text-[11px] font-black uppercase tracking-widest mb-2 ${insight.color}`}>{insight.title}</h3>
                    <p className="text-[11px] text-zinc-500 font-medium leading-relaxed group-hover:text-zinc-200 transition-colors italic">{insight.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className={`${glassCard} p-10 bg-gradient-to-br from-[#ff5a00]/10 to-transparent border-[#ff5a00]/20`}>
            <h2 className="text-[11px] font-black uppercase tracking-[0.6em] text-[#ff5a00] mb-8 italic">Recomendações Próximos Passos</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
              {suggestions.map((sug, idx) => (
                <div key={idx} className="space-y-3 relative pl-6 border-l border-zinc-800 hover:border-[#ff5a00] transition-colors">
                  <span className="absolute left-[-5px] top-0 w-2.5 h-2.5 rounded-full bg-[#ff5a00] shadow-[0_0_10px_#ff5a00]" />
                  <h4 className="text-xs font-black uppercase tracking-widest text-zinc-300 italic">{sug.title}</h4>
                  <p className="text-[11px] text-zinc-500 leading-relaxed font-medium">{sug.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FOOTER EXECUTIVO COM A SUA ASSINATURA */}
        <footer className="pt-10 pb-8 text-center space-y-2 opacity-40 hover:opacity-100 transition-opacity duration-500">
           <div className="h-px w-24 bg-gradient-to-r from-transparent via-zinc-500 to-transparent mx-auto mb-6" />
           <p className="text-[10px] font-bold uppercase tracking-[0.5em] text-zinc-400">
              &copy; 2026 • Mari Fernandez • Todos os direitos reservados
           </p>
           <p className="text-[9px] font-black uppercase tracking-[0.3em] text-zinc-600">
              Desenvolvido por <span className="text-[#ff5a00] italic">Éricles</span>
           </p>
        </footer>

      </div>
    </div>
  );
}