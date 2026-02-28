"use client";

import BrazilMap from "@/components/BrazilMap";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

// Dados Oficiais Google Ads (Novo Lançamento - No Chão da Sala)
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

  const topStates = Object.entries(statesData)
    .sort(([, a], [, b]) => {
      const valA = parseFloat(a[activeMetric].replace(/\./g, "").replace(",", "."));
      const valB = parseFloat(b[activeMetric].replace(/\./g, "").replace(",", "."));
      if (activeMetric === 'cpv' || activeMetric === 'cpm') return valA - valB;
      return valB - valA;
    })
    .slice(0, 5);

  // Vidro jateado com glow sutil em roxo escuro (#780DA6)
  const glassCard = "bg-white/[0.02] border border-[#780DA6]/20 backdrop-blur-xl rounded-[2rem] shadow-[0_8px_32px_rgba(120,13,166,0.1)] transition-all duration-300 hover:bg-white/[0.04] hover:border-[#D99ACE]/40";

  const insights = [
    { title: "Densidade de Volume", text: "São Paulo representa a maior tração com mais de 100k views, porém possui o CPM mais caro (R$ 11,20).", icon: "🏙️", color: "text-[#D99ACE]" },
    { title: "Zona de Eficiência", text: "O eixo Norte/Nordeste possui os CPMs abaixo de R$ 7,50, sendo as áreas de maior rentabilidade da verba.", icon: "📍", color: "text-[#D92B04]" },
    { title: "Projeção Orgânica", text: "Mantendo o histórico da artista (1:4), as 486 mil views compradas devem impulsionar 2 milhões orgânicas.", icon: "🚀", color: "text-[#780DA6]" },
    { title: "Saúde da Conta", text: "CPV sustentado em exatos R$ 0,03. A precisão da segmentação evitou dispersão de cliques.", icon: "🎯", color: "text-[#8C142A]" }
  ];

  const suggestions = [
    { title: "Desmame de São Paulo", text: "Reduzir 10% do orçamento de SP (CPM R$ 11,20) e alocar nos Top 3 mais baratos (AP, PA, MA) para baixar o Custo Efetivo." },
    { title: "Impulso Regionalizado", text: "Criar variações de anúncios no YouTube focados com linguagem regional para o Nordeste, aumentando o CTR." },
    { title: "Acompanhamento Orgânico", text: "Exportar métricas do Studio nas próximas 48h para confirmar se o engajamento natural ultrapassou o Ads." }
  ];

  return (
    <div className="min-h-screen bg-[#0D0D0D] text-zinc-100 p-4 md:p-8 lg:p-12 font-sans selection:bg-[#D92B04] selection:text-white overflow-x-hidden relative">
      
      {/* LUZES AMBIENTES NEON DA CAPA */}
      <div className="fixed top-[-10%] left-[-10%] w-[50%] h-[50%] bg-[#780DA6]/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-[#8C142A]/10 blur-[100px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto space-y-12 relative z-10">
        
        {/* HEADER */}
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 animate-in fade-in slide-in-from-top-4 duration-1000">
          <div>
            <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tighter text-white leading-none">
              <span className="text-[#D92B04] drop-shadow-[0_0_10px_rgba(217,43,4,0.3)]">DASH</span> <span className="text-[#780DA6]">|</span> Mari Fernandez
            </h1>
            <p className="text-[#D99ACE] font-bold text-[10px] tracking-[0.4em] uppercase italic opacity-80 mt-2">BI Analytics • No Chão da Sala</p>
          </div>
          <div className="flex gap-3">
             <div className={`${glassCard} px-6 py-3`}>
                <p className="text-[9px] text-zinc-400 font-black uppercase tracking-widest mb-1 italic">Impr. Ads Totais</p>
                <p className="text-xl font-black text-white leading-none">1.713.778</p>
             </div>
             <div className={`${glassCard} px-6 py-3 border-[#D92B04]/40 shadow-[0_0_20px_rgba(217,43,4,0.15)]`}>
                <p className="text-[9px] text-[#D92B04] font-black uppercase tracking-widest mb-1 italic">CPV Campanha</p>
                <p className="text-xl font-black text-white leading-none italic">R$ 0,03</p>
             </div>
          </div>
        </header>

        {/* AUDIÊNCIA */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className={`${glassCard} p-6`}>
            <h3 className="text-[10px] font-bold text-[#D99ACE] uppercase tracking-widest mb-1">Views Totais (Projetadas)</h3>
            <p className="text-3xl font-black text-white">{formatNum(1994801)}</p>
            <p className="text-[9px] text-[#8C142A] mt-2 font-black italic uppercase">Estimativa Base 1:4</p>
          </div>
          <div className={`${glassCard} p-6`}>
            <h3 className="text-[10px] font-bold text-[#D99ACE] uppercase tracking-widest mb-1">Tração Orgânica (Est.)</h3>
            <p className="text-3xl font-black text-white">{formatNum(1508264)}</p>
            <p className="text-[9px] text-[#780DA6] mt-2 font-black uppercase tracking-tighter italic">Efeito Multiplicador</p>
          </div>
          <div onClick={() => setActiveMetric('visualizations')} className={`${glassCard} p-6 cursor-pointer ${activeMetric === 'visualizations' ? 'border-[#D92B04] bg-[#D92B04]/10 shadow-[0_0_15px_rgba(217,43,4,0.2)]' : ''}`}>
            <h3 className="text-[10px] font-bold text-[#D99ACE] uppercase tracking-widest mb-1">Views Pagas (G. Ads)</h3>
            <p className="text-3xl font-black text-white">{formatNum(486537)}</p>
            <p className="text-[9px] text-zinc-400 mt-2 font-bold uppercase italic">Fator de Impulso Real</p>
          </div>
        </div>

        {/* FINANCEIRO */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div onClick={() => setActiveMetric('cost')} className={`${glassCard} md:col-span-2 p-6 cursor-pointer ${activeMetric === 'cost' ? 'border-[#D92B04] bg-[#D92B04]/10' : ''}`}>
            <h3 className="text-[10px] font-black text-[#D92B04] uppercase tracking-widest mb-1 italic">Investimento Faturado</h3>
            <p className="text-3xl md:text-[2.6rem] font-black text-white leading-none whitespace-nowrap">R$ {formatNum(16468.89, false, 2)}</p>
          </div>
          <div onClick={() => setActiveMetric('cpv')} className={`${glassCard} p-6 cursor-pointer flex flex-col justify-center items-center ${activeMetric === 'cpv' ? 'border-[#D92B04] bg-[#D92B04]/10' : ''}`}>
            <h3 className="text-[10px] font-bold text-[#D99ACE] uppercase tracking-widest mb-1">CPV Médio</h3>
            <p className="text-2xl font-black text-white italic">R$ 0,03</p>
          </div>
          <div onClick={() => setActiveMetric('cpm')} className={`${glassCard} p-6 cursor-pointer flex flex-col justify-center items-center ${activeMetric === 'cpm' ? 'border-[#D92B04] bg-[#D92B04]/10' : ''}`}>
            <h3 className="text-[10px] font-bold text-[#D99ACE] uppercase tracking-widest mb-1">CPM Geral</h3>
            <p className="text-2xl font-black text-white italic opacity-90">R$ 9,61</p>
          </div>
        </div>

        {/* MAPA E DETALHES */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className={`${glassCard} p-8 overflow-hidden shadow-inner`}>
            <BrazilMap activeState={activeState} onStateClick={(id) => setActiveState(id)} data={statesData} activeMetric={activeMetric} />
          </div>
          
          <div className="flex flex-col gap-6">
            <div className="bg-gradient-to-br from-[#D92B04] to-[#8C142A] p-10 rounded-[3rem] shadow-[0_20px_50px_rgba(140,20,42,0.4)] min-h-[220px] flex flex-col justify-center text-white relative overflow-hidden group">
              <div className="absolute top-[-20%] right-[-10%] w-[50%] h-[50%] bg-[#D99ACE]/20 blur-[50px] rounded-full" />
              {activeState && statesData[activeState] ? (
                <div className="w-full relative z-10">
                  <div className="flex justify-between items-center mb-6">
                    <span className="font-black uppercase tracking-widest text-lg italic text-white/60">{statesData[activeState].name}</span>
                    <button onClick={() => setActiveState(null)} className="text-white/50 hover:text-white font-black text-[10px] underline uppercase">Fechar</button>
                  </div>
                  <div className="flex items-baseline gap-2 leading-none">
                    {(activeMetric !== 'visualizations' && activeMetric !== 'impressions') && <span className="text-2xl md:text-3xl font-black">R$</span>}
                    <AnimatedValue 
                      value={formatNum(statesData[activeState][activeMetric], false, (activeMetric === 'visualizations' || activeMetric === 'impressions') ? 0 : 2)} 
                      className="text-5xl md:text-7xl font-black tracking-tighter drop-shadow-xl truncate"
                    />
                  </div>
                  <div className="mt-8 pt-6 border-t border-white/20 flex gap-12">
                     <div><p className="text-white/60 text-[10px] font-black uppercase tracking-widest mb-1 italic">Gasto UF</p><p className="text-xl font-black italic">R$ {statesData[activeState].cost}</p></div>
                     <div><p className="text-white/60 text-[10px] font-black uppercase tracking-widest mb-1 italic">CPM UF</p><p className="text-xl font-black italic">R$ {statesData[activeState].cpm}</p></div>
                  </div>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center opacity-90 text-center relative z-10">
                  <p className="font-black uppercase text-2xl tracking-tighter italic leading-none drop-shadow-md">Inteligência Regional</p>
                  <p className="text-[10px] font-bold uppercase tracking-[0.3em] mt-3 opacity-80 italic">Selecione no mapa para detalhar</p>
                </div>
              )}
            </div>

            <div className={`${glassCard} p-8 flex-1`}>
              <h2 className="text-[10px] font-black mb-8 text-[#D99ACE] uppercase tracking-[0.5em] italic text-center drop-shadow-sm">
                {activeMetric === 'cpv' || activeMetric === 'cpm' ? 'Top Eficiência Regional (Menor Custo)' : 'Top Volume Regional'}
              </h2>
              <div className="space-y-4">
                {topStates.map(([id, state], i) => (
                  <motion.div key={id} whileHover={{ x: 5 }} onClick={() => setActiveState(id)} className={`cursor-pointer flex justify-between items-center p-5 rounded-[1.5rem] transition-all border ${activeState === id ? 'bg-[#D92B04]/20 border-[#D92B04] scale-[1.02] shadow-[0_0_15px_rgba(217,43,4,0.2)]' : 'bg-[#0D0D0D]/50 border-[#780DA6]/30 hover:border-[#D99ACE]/50'}`}>
                    <div className="flex items-center gap-5">
                      <span className={`font-black italic text-xl ${activeState === id ? 'text-[#D99ACE]' : 'text-[#780DA6]'}`}>0{i+1}</span>
                      <span className="font-black uppercase text-[12px] tracking-widest text-zinc-200">{state.name}</span>
                    </div>
                    <span className="font-black text-base text-white">{(activeMetric !== 'visualizations' && activeMetric !== 'impressions') && "R$ "}{state[activeMetric]}</span>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* INTELIGÊNCIA E SUGESTÕES */}
        <section className="pt-16 space-y-12 border-t border-[#780DA6]/30">
          <div className="space-y-6">
            <h2 className="text-[11px] font-black uppercase tracking-[0.6em] text-[#D99ACE] ml-2 italic opacity-80">Análise de Inteligência Estratégica</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {insights.map((insight, idx) => (
                <div key={idx} className={`${glassCard} p-8 flex flex-col gap-4 group`}>
                  <div className="text-3xl filter drop-shadow-[0_0_15px_rgba(217,154,206,0.3)]">{insight.icon}</div>
                  <div>
                    <h3 className={`text-[11px] font-black uppercase tracking-widest mb-2 ${insight.color}`}>{insight.title}</h3>
                    <p className="text-[11px] text-zinc-400 font-medium leading-relaxed group-hover:text-zinc-200 transition-colors italic">{insight.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className={`${glassCard} p-10 bg-gradient-to-br from-[#8C142A]/20 to-transparent border-[#D92B04]/30`}>
            <h2 className="text-[11px] font-black uppercase tracking-[0.6em] text-[#D92B04] mb-8 italic drop-shadow-md">Recomendações Próximos Passos</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
              {suggestions.map((sug, idx) => (
                <div key={idx} className="space-y-3 relative pl-6 border-l border-[#780DA6]/50 hover:border-[#D99ACE] transition-colors">
                  <span className="absolute left-[-5px] top-0 w-2.5 h-2.5 rounded-full bg-[#D92B04] shadow-[0_0_10px_#D92B04]" />
                  <h4 className="text-xs font-black uppercase tracking-widest text-[#D99ACE] italic">{sug.title}</h4>
                  <p className="text-[11px] text-zinc-300 leading-relaxed font-medium">{sug.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="pt-10 pb-8 text-center space-y-2 opacity-50 hover:opacity-100 transition-opacity duration-500">
           <div className="h-px w-24 bg-gradient-to-r from-transparent via-[#780DA6] to-transparent mx-auto mb-6" />
           <p className="text-[10px] font-bold uppercase tracking-[0.5em] text-[#D99ACE]">
              &copy; 2026 • Mari Fernandez • Todos os direitos reservados
           </p>
           <p className="text-[9px] font-black uppercase tracking-[0.3em] text-zinc-500">
              Desenvolvido por <span className="text-[#D92B04] italic drop-shadow-[0_0_5px_rgba(217,43,4,0.5)]">Éricles</span>
           </p>
        </footer>

      </div>
    </div>
  );
}