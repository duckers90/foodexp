import { useState } from 'react';
import { RotateCcw, Flame, Droplets, AlertTriangle, CheckCircle2 } from 'lucide-react';
import {
  BrowningTreatment,
  SugarSampleId,
  simulateBrowningA420,
  simulateDnsSample,
  simulateMaillard,
  simulateTitrationPh,
} from '../../utils/labEngine';

interface ApparatusProps {
  stepNumber: number;
}

const SVG_FONT = "'Times New Roman', 'Songti SC', 'SimSun', serif";

/* ==================== EXP 1: Beverage Total Acid & VC ==================== */
export function Exp1Apparatus({ stepNumber }: ApparatusProps) {
  const [mode, setMode] = useState<'acid' | 'vc'>(stepNumber >= 3 ? 'vc' : 'acid');
  const [degassed, setDegassed] = useState(false);
  const [naohMl, setNaohMl] = useState(0);
  const [vcProtected, setVcProtected] = useState(true);

  const titr = simulateTitrationPh(naohMl, degassed);

  const flaskFill = titr.overTitrated
    ? '#D93855'
    : titr.atEndpoint
    ? '#EC7BA5'
    : titr.ph > 7.4
    ? '#F7C6DA'
    : '#F5E79E';

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3 border-b border-[#DDD7CB]">
        <div className="text-sm font-sans font-bold text-[#1A1C1B]">
          交互实验台 · 酸碱电位滴定与 2,6-二氯靛酚测定
        </div>
        <div className="grid grid-cols-2 sm:inline-flex border border-[#C9C3B6] bg-[#F6F4EF]">
          <button
            type="button"
            onClick={() => setMode('acid')}
            className={`px-3 py-2 min-h-[42px] text-xs sm:text-sm font-sans transition-colors whitespace-nowrap ${
              mode === 'acid'
                ? 'bg-[#0E4D45] text-white font-bold'
                : 'text-[#4A4F4D] hover:text-[#1A1C1B]'
            }`}
          >
            东鹏特饮总酸滴定
          </button>
          <button
            type="button"
            onClick={() => setMode('vc')}
            className={`px-3 py-2 min-h-[42px] text-xs sm:text-sm font-sans border-l border-[#C9C3B6] transition-colors whitespace-nowrap ${
              mode === 'vc'
                ? 'bg-[#0E4D45] text-white font-bold'
                : 'text-[#4A4F4D] hover:text-[#1A1C1B]'
            }`}
          >
            柑橘汁 VC 测定
          </button>
        </div>
      </div>

      {mode === 'acid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
          {/* SVG Titration Stand */}
          <div className="sm:col-span-6 bg-[#FAF9F5] border border-[#CFC9BC] p-4 flex flex-col items-center justify-center">
            <svg viewBox="0 0 220 230" className="w-full max-w-[210px] h-auto" role="img" aria-label="酸碱滴定与pH计虚拟装置">
              {/* Stand */}
              <rect x="28" y="210" width="164" height="7" fill="#3D4240" />
              <rect x="44" y="20" width="5" height="190" fill="#5A5E5C" />
              <rect x="44" y="42" width="66" height="4" fill="#5A5E5C" />
              {/* Burette */}
              <rect x="104" y="16" width="14" height="106" fill="#FFFFFF" stroke="#1A1C1B" strokeWidth="1.4" />
              <rect
                x="105.5"
                y={22 + (naohMl / 14) * 84}
                width="11"
                height={Math.max(4, 98 - (naohMl / 14) * 84)}
                fill="#C4DFE6"
              />
              {[30, 48, 66, 84, 102].map((y) => (
                <line key={y} x1="104" y1={y} x2="111" y2={y} stroke="#3D4240" strokeWidth="0.9" />
              ))}
              {/* Stopcock & tip */}
              <rect x="100" y="122" width="22" height="5" fill="#0E4D45" />
              <polygon points="108,127 114,127 112,138 110,138" fill="#D5CFC2" stroke="#1A1C1B" strokeWidth="0.9" />
              {naohMl > 0 && <circle cx="111" cy="146" r="2.4" fill="#0E4D45" />}

              {/* Conical Flask */}
              <path
                d="M98 148 L124 148 L124 162 L148 202 Q151 208 144 208 L78 208 Q71 208 74 202 L98 162 Z"
                fill="#FFFFFF"
                stroke="#1A1C1B"
                strokeWidth="1.5"
              />
              <path
                d="M89 178 L133 178 L146 202 Q148 206 143 206 L79 206 Q74 206 76 202 Z"
                fill={flaskFill}
                fillOpacity="0.86"
              />
              {!degassed && (
                <g fill="#FFFFFF" fillOpacity="0.9" stroke="#C9C3B6" strokeWidth="0.5">
                  <circle cx="96" cy="195" r="2.2" />
                  <circle cx="112" cy="188" r="2.6" />
                  <circle cx="124" cy="196" r="1.9" />
                  <circle cx="105" cy="182" r="1.7" />
                </g>
              )}
              {/* pH Electrode Probe */}
              <path d="M168 95 L168 135 L120 190" fill="none" stroke="#1A1C1B" strokeWidth="2.2" />
              <rect x="148" y="42" width="58" height="54" fill="#1A1C1B" stroke="#0E4D45" strokeWidth="1.2" />
              <text x="177" y="57" textAnchor="middle" fill="#B8B1A2" fontSize="9.5" fontFamily={SVG_FONT}>pH METER</text>
              <text
                x="177"
                y="82"
                textAnchor="middle"
                fill={titr.atEndpoint ? '#6ED4BA' : titr.overTitrated ? '#F48C86' : '#E8E4D9'}
                fontSize="16"
                fontWeight="bold"
                fontFamily={SVG_FONT}
              >
                {titr.ph.toFixed(2)}
              </text>
            </svg>
            <div className="mt-2.5 text-xs sm:text-sm font-serif text-[#4F5451] text-center leading-snug">
              {degassed ? '状态：已脱气稀释 · 空白对照就绪' : '提示：东鹏特饮含溶解 CO₂ 气泡，尚未脱气'}
            </div>
          </div>

          {/* Controls & Digital Readouts */}
          <div className="sm:col-span-6 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 bg-[#CFC9BC] border border-[#CFC9BC] gap-px">
              <div className="p-3.5 bg-[#FAF9F5]">
                <div className="text-xs font-sans text-[#636765]">已滴加 NaOH (0.1 M)</div>
                <div className="mt-1 text-2xl font-bold font-serif tabular-nums text-[#1A1C1B]">
                  {naohMl.toFixed(1)} <span className="text-xs font-normal text-[#636765]">mL</span>
                </div>
              </div>
              <div className="p-3.5 bg-[#FAF9F5]">
                <div className="text-xs font-sans text-[#636765]">折合柠檬酸总酸</div>
                <div className="mt-1 text-2xl font-bold font-serif tabular-nums text-[#0E4D45]">
                  {titr.citricAcidGPerL.toFixed(2)}{' '}
                  <span className="text-xs font-normal text-[#636765]">g/L</span>
                </div>
              </div>
            </div>

            <div
              className={`p-3.5 border text-xs sm:text-sm font-serif flex items-start gap-2 leading-[1.65] ${
                titr.atEndpoint
                  ? 'bg-[#F0F7F5] border-[#A8CCC4] text-[#0E3A34]'
                  : titr.overTitrated
                  ? 'bg-[#FDF4F3] border-[#DFB5B2] text-[#6B1A17]'
                  : 'bg-[#FAF9F5] border-[#DDD7CB] text-[#3D4240]'
              }`}
            >
              {titr.atEndpoint ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#0E4D45]" aria-hidden="true" />
              ) : titr.overTitrated ? (
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#9E2A25]" aria-hidden="true" />
              ) : (
                <Droplets className="w-4 h-4 shrink-0 mt-0.5 text-[#0E4D45]" aria-hidden="true" />
              )}
              <span>
                {titr.atEndpoint
                  ? `已达滴定终点（pH ${titr.ph.toFixed(2)}，微粉红 30 s 不褪色）${!degassed ? '，但因未脱气 CO₂ 耗碱导致结果偏高！' : '，数据准确！'}`
                  : titr.overTitrated
                  ? `滴定过量（pH ${titr.ph.toFixed(2)}）！溶液呈深紫红色，请重置后近终点微滴控制。`
                  : `当前 pH ${titr.ph.toFixed(2)}，目标电位终点为 pH 8.20 附近。`}
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setDegassed(true);
                  setNaohMl(0);
                }}
                className={`px-3.5 py-2 min-h-[44px] text-xs sm:text-sm font-sans font-bold border transition-colors ${
                  degassed
                    ? 'bg-[#F0F7F5] border-[#0E4D45] text-[#0E4D45]'
                    : 'bg-white border-[#1A1C1B] text-[#1A1C1B] hover:bg-[#F6F4EF]'
                }`}
              >
                {degassed ? '已完成超声脱气' : '1. 超声/振摇脱气'}
              </button>
              <button
                type="button"
                onClick={() => setNaohMl((v) => Math.min(14, Number((v + 1.0).toFixed(1))))}
                className="px-3.5 py-2 min-h-[44px] text-xs sm:text-sm font-sans font-bold bg-[#0E4D45] hover:bg-[#09352F] text-white border border-[#0E4D45] transition-colors"
              >
                滴加 +1.0 mL
              </button>
              <button
                type="button"
                onClick={() => setNaohMl((v) => Math.min(14, Number((v + 0.2).toFixed(1))))}
                className="px-3.5 py-2 min-h-[44px] text-xs sm:text-sm font-sans font-bold bg-[#1A1C1B] hover:bg-[#333735] text-white border border-[#1A1C1B] transition-colors"
              >
                近终点微滴 +0.2 mL
              </button>
              <button
                type="button"
                onClick={() => setNaohMl(0)}
                aria-label="重置滴定体积"
                className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] text-xs sm:text-sm font-sans font-bold border border-[#C9C3B6] text-[#4A4F4D] hover:bg-[#F6F4EF]"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                重置
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs sm:text-sm font-sans font-bold text-[#4A4F4D] w-full sm:w-auto">鲜榨柑橘汁样品处理方式：</span>
            <button
              type="button"
              onClick={() => setVcProtected(true)}
              className={`px-3.5 py-2 min-h-[44px] text-xs sm:text-sm font-sans font-bold border transition-colors ${
                vcProtected
                  ? 'bg-[#0E4D45] text-white border-[#0E4D45]'
                  : 'bg-white text-[#4A4F4D] border-[#C9C3B6] hover:border-[#1A1C1B]'
              }`}
            >
              偏磷酸避光现配快测
            </button>
            <button
              type="button"
              onClick={() => setVcProtected(false)}
              className={`px-3.5 py-2 min-h-[44px] text-xs sm:text-sm font-sans font-bold border transition-colors ${
                !vcProtected
                  ? 'bg-[#8C5214] text-white border-[#8C5214]'
                  : 'bg-white text-[#4A4F4D] border-[#C9C3B6] hover:border-[#1A1C1B]'
              }`}
            >
              室温敞口静置 2 h（对照误区）
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 bg-[#CFC9BC] border border-[#CFC9BC] gap-px">
            <div className="p-4 bg-[#FAF9F5]">
              <div className="text-xs font-sans text-[#636765]">实测 VC 均值 (n=3)</div>
              <div className="mt-1.5 text-2xl font-bold font-serif tabular-nums text-[#1A1C1B]">
                {vcProtected ? '42.6' : '26.1'}
                <span className="text-xs font-normal text-[#636765] ml-1">mg/100mL</span>
              </div>
            </div>
            <div className="p-4 bg-[#FAF9F5]">
              <div className="text-xs font-sans text-[#636765]">平行精密度 RSD</div>
              <div
                className={`mt-1.5 text-2xl font-bold font-serif tabular-nums ${
                  vcProtected ? 'text-[#0E4D45]' : 'text-[#8E2420]'
                }`}
              >
                {vcProtected ? '1.42%' : '6.85%'}
              </div>
            </div>
            <div className="p-4 bg-[#FAF9F5]">
              <div className="text-xs font-sans text-[#636765]">加标回收率</div>
              <div
                className={`mt-1.5 text-2xl font-bold font-serif tabular-nums ${
                  vcProtected ? 'text-[#0E4D45]' : 'text-[#8E2420]'
                }`}
              >
                {vcProtected ? '97.4%' : '63.8%'}
              </div>
            </div>
          </div>

          <div className="p-4 bg-[#FAF9F5] border border-[#DDD7CB] text-xs sm:text-sm font-serif text-[#3D4240] space-y-1 leading-[1.7]">
            <div className="font-sans font-bold text-[#1A1C1B]">
              配料表关键稳定因子对照（东鹏特饮 / 含 VC 饮料）
            </div>
            <p>
              柠檬酸 + 柠檬酸钠构建酸性缓冲对（pH ≈ 3.2），螯合微量金属离子并配合避光包装，有效抑制抗坏血酸氧化降解。
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

/* ==================== EXP 2: Enzymatic Browning ==================== */
export function Exp2Apparatus() {
  const [treatment, setTreatment] = useState<BrowningTreatment>('blank');
  const [minutes, setMinutes] = useState(30);
  const [showPineappleRef, setShowPineappleRef] = useState(false);

  const treatments: { id: BrowningTreatment; label: string; color: string }[] = [
    { id: 'blank', label: '空白对照', color: '#7A3E11' },
    { id: 'nacl', label: '1% NaCl', color: '#A66F24' },
    { id: 'citric', label: '0.5% 柠檬酸', color: '#2B5B84' },
    { id: 'vc', label: '0.5% VC 护色', color: '#0E4D45' },
    { id: 'blanch', label: '95℃ 热烫 2 min', color: '#1F6F50' },
  ];

  const current = simulateBrowningA420(treatment, minutes);

  const darkness = Math.max(0, Math.min(1, (78 - current.lStar) / 28));
  const r = Math.round(252 - darkness * 126);
  const g = Math.round(240 - darkness * 155);
  const b = Math.round(196 - darkness * 145);
  const sliceColor = `rgb(${r}, ${g}, ${b})`;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#DDD7CB]">
        <div className="text-sm font-sans font-bold text-[#1A1C1B]">
          交互实验台 · PPO 酶促褐变护色对比与 A420 动力学
        </div>
        <button
          type="button"
          onClick={() => setShowPineappleRef((v) => !v)}
          className={`px-3 py-1.5 min-h-[40px] text-xs sm:text-sm font-sans font-bold border transition-colors ${
            showPineappleRef
              ? 'bg-[#FAF5EB] border-[#8C5214] text-[#7A440C]'
              : 'bg-white border-[#C9C3B6] text-[#4A4F4D] hover:border-[#1A1C1B]'
          }`}
        >
          {showPineappleRef ? '已叠加徐福记凤梨馅参照' : '对比徐福记凤梨馅参照'}
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {treatments.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTreatment(t.id)}
            className={`px-3.5 py-2 min-h-[42px] text-xs sm:text-sm font-sans border transition-colors whitespace-nowrap ${
              treatment === t.id
                ? 'bg-[#0E4D45] text-white border-[#0E4D45] font-bold'
                : 'bg-white text-[#3D4240] border-[#C9C3B6] hover:border-[#0E4D45]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="space-y-2 py-1">
        <div className="flex items-center justify-between text-xs sm:text-sm">
          <label htmlFor="exp2-time" className="font-sans font-bold text-[#3D4240]">
            恒温保温时间（25℃）
          </label>
          <span className="font-serif tabular-nums font-bold text-[#0E4D45]">{minutes} min</span>
        </div>
        <input
          id="exp2-time"
          type="range"
          min={0}
          max={60}
          step={5}
          value={minutes}
          onChange={(e) => setMinutes(Number(e.target.value))}
          className="lab-slider w-full"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-stretch">
        <div className="sm:col-span-5 bg-[#FAF9F5] border border-[#CFC9BC] p-4 flex flex-col items-center justify-center">
          <svg viewBox="0 0 180 140" className="w-full max-w-[175px] h-auto" role="img" aria-label="麻涌香蕉鲜切片色泽实时演变">
            <ellipse cx="90" cy="78" rx="68" ry="44" fill="#FFFFFF" stroke="#8C867A" strokeWidth="1.5" />
            <ellipse cx="90" cy="76" rx="48" ry="30" fill={sliceColor} stroke="#8C5214" strokeOpacity="0.35" strokeWidth="1.6" />
            <ellipse cx="90" cy="76" rx="18" ry="10" fill="none" stroke="#7A3E11" strokeOpacity="0.22" strokeDasharray="3 3" />
            <text x="90" y="133" textAnchor="middle" fill="#3D4240" fontSize="11" fontFamily={SVG_FONT}>
              {treatments.find((t) => t.id === treatment)?.label} · {minutes} min
            </text>
          </svg>
          {showPineappleRef && (
            <div className="mt-2.5 w-full p-2.5 bg-[#FAF5EB] border border-[#D4C3A3] text-xs font-serif text-[#5C3409] leading-[1.6]">
              <strong className="font-sans">徐福记凤梨馅参照：</strong>
              L* ≈ 64.5，b* +38.2（天然低 pH + 快速热灭酶锁住均匀金黄）
            </div>
          )}
        </div>

        <div className="sm:col-span-7 flex flex-col justify-between gap-3">
          <div className="bg-[#FAF9F5] border border-[#CFC9BC] p-3.5">
            <div className="text-xs sm:text-sm font-sans font-bold text-[#3D4240] mb-1">
              A420 褐变度动力学曲线（0–60 min）
            </div>
            <svg viewBox="0 0 280 118" className="w-full h-auto" role="img" aria-label="五种护色处理A420褐变动力学曲线">
              <line x1="36" y1="12" x2="36" y2="95" stroke="#8C867A" strokeWidth="1" />
              <line x1="36" y1="95" x2="266" y2="95" stroke="#8C867A" strokeWidth="1" />
              {[0, 0.4, 0.8].map((val) => {
                const y = 95 - (val / 0.85) * 80;
                return (
                  <g key={val}>
                    <line x1="36" y1={y} x2="266" y2={y} stroke="#DFDAD0" strokeDasharray="2 2" />
                    <text x="30" y={y + 3.5} textAnchor="end" fontSize="10" fill="#5A5E5C" fontFamily={SVG_FONT}>
                      {val.toFixed(1)}
                    </text>
                  </g>
                );
              })}
              {treatments.map((t) => {
                const pts = [0, 15, 30, 45, 60]
                  .map((m) => {
                    const x = 36 + (m / 60) * 226;
                    const y = 95 - (simulateBrowningA420(t.id, m).a420 / 0.85) * 80;
                    return `${x},${y}`;
                  })
                  .join(' ');
                const isSelected = t.id === treatment;
                return (
                  <polyline
                    key={t.id}
                    points={pts}
                    fill="none"
                    stroke={t.color}
                    strokeWidth={isSelected ? 2.4 : 1.1}
                    strokeOpacity={isSelected ? 1 : 0.35}
                  />
                );
              })}
              <circle
                cx={36 + (minutes / 60) * 226}
                cy={95 - (current.a420 / 0.85) * 80}
                r="4"
                fill="#0E4D45"
                stroke="#FFFFFF"
                strokeWidth="1.4"
              />
              <text x="151" y="112" textAnchor="middle" fontSize="10" fill="#5A5E5C" fontFamily={SVG_FONT}>
                保温时间 (min)
              </text>
            </svg>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 bg-[#CFC9BC] border border-[#CFC9BC] gap-px">
            <div className="p-3 bg-[#FAF9F5]">
              <div className="text-xs font-sans text-[#636765]">褐变度 A420</div>
              <div className="text-xl font-bold font-serif tabular-nums text-[#1A1C1B]">
                {current.a420.toFixed(3)}
              </div>
            </div>
            <div className="p-3 bg-[#FAF9F5]">
              <div className="text-xs font-sans text-[#636765]">亮度值 L*</div>
              <div className="text-xl font-bold font-serif tabular-nums text-[#0E4D45]">
                {current.lStar.toFixed(1)}
              </div>
            </div>
            <div className="p-3 bg-[#FAF9F5]">
              <div className="text-xs font-sans text-[#636765]">体系 pH</div>
              <div className="text-xl font-bold font-serif tabular-nums text-[#1A1C1B]">
                {current.ph.toFixed(1)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==================== EXP 3: DNS Reducing Sugar ==================== */
export function Exp3Apparatus() {
  const [heated, setHeated] = useState(false);
  const [dilutedProperly, setDilutedProperly] = useState(false);
  const [selectedSample, setSelectedSample] = useState<SugarSampleId>('shilong_maltose');

  const sampleIds: SugarSampleId[] = [
    'raw_rice',
    'cooked_rice',
    'daojiao_noodle',
    'sachima',
    'shilong_maltose',
  ];
  const active = simulateDnsSample(selectedSample, dilutedProperly);

  const getTubeColor = (a540: number) => {
    if (!heated) return '#F3DC74';
    if (a540 > 0.9) return '#712B14';
    if (a540 > 0.5) return '#B14217';
    if (a540 > 0.25) return '#CE6320';
    return '#D99425';
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3 border-b border-[#DDD7CB]">
        <div className="text-sm font-sans font-bold text-[#1A1C1B]">
          交互实验台 · DNS 沸水浴显色与 540 nm 比色测定
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setHeated(true)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] text-xs sm:text-sm font-sans font-bold border transition-colors ${
              heated
                ? 'bg-[#0E4D45] text-white border-[#0E4D45]'
                : 'bg-[#1A1C1B] hover:bg-[#0E4D45] text-white border-[#1A1C1B]'
            }`}
          >
            <Flame className="w-4 h-4" aria-hidden="true" />
            {heated ? '已完成 5 min 沸水浴显色' : '启动沸水浴显色 (5 min)'}
          </button>
          <button
            type="button"
            onClick={() => setDilutedProperly((v) => !v)}
            className={`px-3.5 py-2 min-h-[44px] text-xs sm:text-sm font-sans font-bold border transition-colors ${
              dilutedProperly
                ? 'bg-[#F0F7F5] border-[#0E4D45] text-[#0E4D45]'
                : 'bg-white border-[#C9C3B6] text-[#3D4240] hover:border-[#0E4D45]'
            }`}
          >
            {dilutedProperly ? '已规范稀释（线性区内）' : '高糖样品规范稀释'}
          </button>
        </div>
      </div>

      {/* 5 Interactive Test Tubes */}
      <div className="grid grid-cols-3 sm:grid-cols-5 bg-[#CFC9BC] border border-[#CFC9BC] gap-px">
        {sampleIds.map((id) => {
          const item = simulateDnsSample(id, dilutedProperly);
          const isSel = id === selectedSample;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setSelectedSample(id)}
              className={`p-3 text-center transition-colors flex flex-col items-center gap-1.5 min-h-[112px] ${
                isSel
                  ? 'bg-[#F0F7F5] border-b-2 border-b-[#0E4D45]'
                  : 'bg-[#FAF9F5] hover:bg-white'
              }`}
            >
              <svg viewBox="0 0 36 74" className="w-8 h-16" aria-hidden="true">
                <rect x="8" y="4" width="20" height="62" rx="10" fill="#FFFFFF" stroke="#1A1C1B" strokeWidth="1.2" />
                <rect
                  x="9.5"
                  y="28"
                  width="17"
                  height="36.5"
                  rx="8.5"
                  fill={getTubeColor(item.a540)}
                />
                <line x1="6" y1="6" x2="30" y2="6" stroke="#1A1C1B" strokeWidth="1.6" />
              </svg>
              <span className="text-xs font-serif text-[#1A1C1B] leading-snug">
                {item.name.replace('（对照）', '')}
              </span>
            </button>
          );
        })}
        <div
          aria-hidden="true"
          className="sm:hidden bg-[#FAF9F5] flex items-center justify-center p-3 text-xs font-serif text-[#9C978C]"
        >
          共 5 管
        </div>
      </div>

      {/* Readouts */}
      <div className="grid grid-cols-1 sm:grid-cols-3 bg-[#CFC9BC] border border-[#CFC9BC] gap-px">
        <div className="p-3.5 bg-[#FAF9F5]">
          <div className="text-xs font-sans text-[#636765]">当前比色管 · 540 nm</div>
          <div className="mt-1 text-2xl font-bold font-serif tabular-nums text-[#1A1C1B]">
            {heated ? active.a540.toFixed(3) : '0.012'}
          </div>
          <div className="text-xs font-serif text-[#5A5E5C] mt-0.5">{active.name}</div>
        </div>
        <div className="p-3.5 bg-[#FAF9F5]">
          <div className="text-xs font-sans text-[#636765]">葡萄糖标准曲线 R²</div>
          <div className="mt-1 text-2xl font-bold font-serif tabular-nums text-[#0E4D45]">
            0.9986
          </div>
          <div className="text-xs font-serif text-[#5A5E5C] mt-0.5">y = 0.862x - 0.014</div>
        </div>
        <div className="p-3.5 bg-[#FAF9F5]">
          <div className="text-xs font-sans text-[#636765]">换算还原糖含量</div>
          <div className="mt-1 text-2xl font-bold font-serif tabular-nums text-[#1A1C1B]">
            {heated ? `${active.reducingSugarPct.toFixed(2)}%` : '--'}
          </div>
          <div className="text-xs font-sans text-[#5A5E5C] mt-0.5">
            {heated && active.overRange ? '吸光度超 0.85 线性上限！' : '线性区 0.2–0.8 可靠'}
          </div>
        </div>
      </div>

      {heated && active.overRange && (
        <div className="p-3.5 bg-[#FAF5EB] border border-[#D4C3A3] text-xs sm:text-sm font-serif text-[#5C3409] flex items-start gap-2 leading-[1.65]">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#8C5214]" aria-hidden="true" />
          <span>
            <strong className="font-sans">线性超限提示：</strong>
            {active.name}当前 A540 = {active.a540.toFixed(2)} 超过标准曲线最高点（0.85），请点击上方「高糖样品规范稀释」后重新显色测定！
          </span>
        </div>
      )}
    </div>
  );
}

/* ==================== EXP 4: Maillard Reaction ==================== */
export function Exp4Apparatus() {
  const [ph, setPh] = useState<6.5 | 7.5 | 8.5>(7.5);
  const [tempC, setTempC] = useState<80 | 90 | 100>(90);
  const [minutes, setMinutes] = useState(30);
  const [productRef, setProductRef] = useState<'mooncake' | 'coffee' | 'sausage'>('mooncake');

  const res = simulateMaillard(ph, tempC, minutes);

  const brownIntensity = Math.min(1, res.a420 / 1.25);
  const r = Math.round(254 - brownIntensity * 170);
  const g = Math.round(249 - brownIntensity * 204);
  const b = Math.round(220 - brownIntensity * 198);
  const liquidColor = `rgb(${r}, ${g}, ${b})`;

  const productData = {
    mooncake: { name: '华美月饼饼皮提取液', a420: 0.742, note: '枧水调微碱 + 转化糖浆高温烘焙，表面形成油润金棕类黑精。' },
    coffee: { name: '雀巢咖啡（东莞工厂）', a420: 1.185, note: '高温深度焙烤，美拉德与 Strecker 降解赋予浓郁焦香与深褐。' },
    sausage: { name: '高埗矮仔肠提取液', a420: 0.318, note: '45–55℃ 温和干燥晾晒，适度美拉德协同脂质氧化形成红亮腊香。' },
  };

  return (
    <div className="space-y-4">
      <div className="pb-3 border-b border-[#DDD7CB] text-sm font-sans font-bold text-[#1A1C1B]">
        交互实验台 · 糖-胺美拉德反应水浴模型（葡萄糖 + 赖氨酸）
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div className="space-y-1.5">
          <div className="text-xs sm:text-sm font-sans font-bold text-[#4A4F4D]">缓冲体系 pH</div>
          <div className="grid grid-cols-3 bg-[#CFC9BC] border border-[#CFC9BC] gap-px">
            {([6.5, 7.5, 8.5] as const).map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => setPh(val)}
                className={`py-2 min-h-[42px] text-xs sm:text-sm font-serif font-bold transition-colors ${
                  ph === val
                    ? 'bg-[#0E4D45] text-white'
                    : 'bg-white text-[#3D4240] hover:bg-[#FAF9F5]'
                }`}
              >
                pH {val}
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-1.5">
          <div className="text-xs sm:text-sm font-sans font-bold text-[#4A4F4D]">水浴加热温度</div>
          <div className="grid grid-cols-3 bg-[#CFC9BC] border border-[#CFC9BC] gap-px">
            {([80, 90, 100] as const).map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => setTempC(val)}
                className={`py-2 min-h-[42px] text-xs sm:text-sm font-serif font-bold transition-colors ${
                  tempC === val
                    ? 'bg-[#1A1C1B] text-white'
                    : 'bg-white text-[#3D4240] hover:bg-[#FAF9F5]'
                }`}
              >
                {val}℃
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-2 py-1">
        <div className="flex justify-between text-xs sm:text-sm">
          <label htmlFor="exp4-time" className="font-sans font-bold text-[#3D4240]">水浴加热时间</label>
          <span className="font-serif tabular-nums font-bold text-[#0E4D45]">{minutes} min</span>
        </div>
        <input
          id="exp4-time"
          type="range"
          min={10}
          max={40}
          step={5}
          value={minutes}
          onChange={(e) => setMinutes(Number(e.target.value))}
          className="lab-slider w-full"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
        <div className="sm:col-span-5 bg-[#FAF9F5] border border-[#CFC9BC] p-4 flex flex-col items-center">
          <svg viewBox="0 0 180 120" className="w-full max-w-[175px] h-auto" role="img" aria-label="美拉德反应水浴显色试管">
            <rect x="18" y="54" width="144" height="56" fill="#E3EDF0" stroke="#2B5B84" strokeWidth="1.2" />
            <text x="90" y="102" textAnchor="middle" fontSize="10" fill="#1F4463" fontFamily={SVG_FONT}>
              WATER BATH {tempC}℃
            </text>
            <rect x="74" y="14" width="32" height="72" rx="14" fill="#FFFFFF" stroke="#1A1C1B" strokeWidth="1.4" />
            <rect x="76" y="38" width="28" height="46" rx="12" fill={liquidColor} />
            <text x="90" y="30" textAnchor="middle" fontSize="9.5" fill="#3D4240" fontFamily={SVG_FONT}>
              pH {ph}
            </text>
          </svg>
        </div>

        <div className="sm:col-span-7 grid grid-cols-1 sm:grid-cols-3 bg-[#CFC9BC] border border-[#CFC9BC] gap-px">
          <div className="p-3.5 bg-[#FAF9F5]">
            <div className="text-xs font-sans text-[#636765]">中间体 A280</div>
            <div className="mt-1 text-xl font-bold font-serif tabular-nums text-[#1A1C1B]">
              {res.a280.toFixed(3)}
            </div>
          </div>
          <div className="p-3.5 bg-[#FAF9F5]">
            <div className="text-xs font-sans text-[#636765]">褐变度 A420</div>
            <div className="mt-1 text-xl font-bold font-serif tabular-nums text-[#7A440C]">
              {res.a420.toFixed(3)}
            </div>
          </div>
          <div className="p-3.5 bg-[#FAF9F5]">
            <div className="text-xs font-sans text-[#636765]">游离氨基残留</div>
            <div className="mt-1 text-xl font-bold font-serif tabular-nums text-[#0E4D45]">
              {res.freeAminoRemainPct.toFixed(1)}%
            </div>
          </div>
        </div>
      </div>

      {/* Dongguan Product Comparison Strip */}
      <div className="p-4 bg-[#FAF9F5] border border-[#CFC9BC] space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2DDD2] pb-2.5">
          <span className="text-xs sm:text-sm font-sans font-bold text-[#1A1C1B]">东莞企业产品提取液实测参照</span>
          <div className="flex flex-wrap gap-1.5">
            {(['mooncake', 'coffee', 'sausage'] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setProductRef(k)}
                className={`px-3 py-1.5 min-h-[38px] text-xs font-sans border ${
                  productRef === k
                    ? 'bg-white border-[#0E4D45] text-[#0E4D45] font-bold'
                    : 'bg-transparent border-transparent text-[#5A5E5C] hover:text-[#1A1C1B]'
                }`}
              >
                {k === 'mooncake' ? '华美月饼' : k === 'coffee' ? '雀巢咖啡' : '高埗矮仔肠'}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm font-serif text-[#3D4240] leading-[1.65]">
          <span>{productData[productRef].note}</span>
          <span className="tabular-nums font-bold text-[#1A1C1B] shrink-0">
            A420 = {productData[productRef].a420.toFixed(3)}
          </span>
        </div>
      </div>
    </div>
  );
}
