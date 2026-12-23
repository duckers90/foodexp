import { useState } from 'react';
import { CheckCircle2, AlertTriangle, Snowflake, ShieldCheck } from 'lucide-react';
import {
  ByproductType,
  PreservationFactors,
  simulateByproductFormulation,
  simulatePectin,
  simulatePreservation,
  simulateProteinFunctionality,
} from '../../utils/labEngine';

const SVG_FONT = "'Times New Roman', 'Songti SC', 'SimSun', serif";

/* ==================== EXP 5: Pectin Extraction & Gel ==================== */
export function Exp5Apparatus() {
  const [extractPh, setExtractPh] = useState(1.8);
  const [extractTempC, setExtractTempC] = useState(88);
  const [precipitated, setPrecipitated] = useState(false);
  const [gelSugarPct, setGelSugarPct] = useState(65);
  const [gelPh, setGelPh] = useState(3.0);

  const res = simulatePectin(extractPh, extractTempC, gelSugarPct, gelPh);

  return (
    <div className="space-y-4">
      <div className="pb-3 border-b border-[#DDD7CB] text-sm font-sans font-bold text-[#1A1C1B]">
        交互实验台 · 本地柚子皮酸提醇沉与高甲氧基果胶凝胶测试
      </div>

      {/* Stage 1: Acid extraction */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-[#FAF9F5] border border-[#CFC9BC]">
        <div className="space-y-3">
          <div className="flex justify-between text-xs sm:text-sm">
            <label htmlFor="exp5-ph" className="font-sans font-bold text-[#3D4240]">酸提液 pH（推荐 1.5–2.0）</label>
            <span className="font-serif tabular-nums font-bold text-[#0E4D45]">{extractPh.toFixed(1)}</span>
          </div>
          <input
            id="exp5-ph"
            type="range"
            min={1.0}
            max={4.5}
            step={0.1}
            value={extractPh}
            onChange={(e) => setExtractPh(Number(e.target.value))}
            className="lab-slider w-full"
          />
          <div className="flex justify-between text-xs sm:text-sm pt-1.5">
            <label htmlFor="exp5-temp" className="font-sans font-bold text-[#3D4240]">水浴温度（推荐 85–90℃）</label>
            <span className="font-serif tabular-nums font-bold text-[#0E4D45]">{extractTempC}℃</span>
          </div>
          <input
            id="exp5-temp"
            type="range"
            min={65}
            max={98}
            step={1}
            value={extractTempC}
            onChange={(e) => setExtractTempC(Number(e.target.value))}
            className="lab-slider w-full"
          />
        </div>

        <div className="flex flex-col justify-between gap-2.5 sm:border-l sm:border-[#DDD7CB] sm:pl-4 pt-3 sm:pt-0 border-t sm:border-t-0 border-[#DDD7CB]">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-xs sm:text-sm font-sans text-[#636765]">预估干基果胶得率</span>
            <span className="text-2xl font-bold font-serif tabular-nums text-[#0E4D45]">
              {res.yieldPct.toFixed(1)}%
            </span>
          </div>
          <button
            type="button"
            onClick={() => setPrecipitated((v) => !v)}
            className={`w-full py-2.5 px-3 min-h-[44px] text-xs sm:text-sm font-sans font-bold border transition-colors ${
              precipitated
                ? 'bg-[#0E4D45] text-white border-[#0E4D45]'
                : 'bg-[#1A1C1B] hover:bg-[#0E4D45] text-white border-[#1A1C1B]'
            }`}
          >
            {precipitated ? '已冷却并在通风处完成 95% 乙醇醇沉' : '冷却并加 2 倍体积 95% 乙醇醇沉'}
          </button>
          <p className="text-xs font-serif text-[#7A440C] leading-snug">
            安全提示：醇沉须先冷却滤液，严禁明火并保持通风。
          </p>
        </div>
      </div>

      {/* Stage 2: Gel Formulation */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
        <div className="sm:col-span-5 bg-[#FAF9F5] border border-[#CFC9BC] p-4 flex flex-col items-center">
          <svg viewBox="0 0 180 120" className="w-full max-w-[170px] h-auto" role="img" aria-label="果胶凝胶成型状态示意图">
            <rect x="20" y="96" width="140" height="7" fill="#B8B1A2" />
            {res.gelFormed ? (
              <path
                d="M52 96 L60 40 Q90 34 120 40 L128 96 Z"
                fill="#E8B986"
                fillOpacity="0.92"
                stroke="#8C5214"
                strokeWidth="1.4"
              />
            ) : (
              <path
                d="M34 96 Q90 74 146 96 Z"
                fill="#F2D7B6"
                fillOpacity="0.9"
                stroke="#A66F24"
                strokeWidth="1.3"
              />
            )}
            <text x="90" y="24" textAnchor="middle" fontSize="11" fill="#1A1C1B" fontWeight="bold" fontFamily={SVG_FONT}>
              {res.gelFormed ? '凝胶成型 · 弹性良好' : '未成胶 · 呈流动稀液'}
            </text>
          </svg>
        </div>

        <div className="sm:col-span-7 space-y-3">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setGelSugarPct(65);
                setGelPh(3.0);
              }}
              className={`px-3 py-2 min-h-[42px] text-xs sm:text-sm font-sans font-bold border ${
                gelSugarPct === 65 && gelPh === 3.0
                  ? 'bg-[#0E4D45] text-white border-[#0E4D45]'
                  : 'bg-white text-[#3D4240] border-[#C9C3B6]'
              }`}
            >
              高糖低酸（65% 糖 · pH 3.0）
            </button>
            <button
              type="button"
              onClick={() => {
                setGelSugarPct(30);
                setGelPh(5.5);
              }}
              className={`px-3 py-2 min-h-[42px] text-xs sm:text-sm font-sans font-bold border ${
                gelSugarPct === 30 && gelPh === 5.5
                  ? 'bg-[#8C5214] text-white border-[#8C5214]'
                  : 'bg-white text-[#3D4240] border-[#C9C3B6]'
              }`}
            >
              低糖近中性（30% 糖 · pH 5.5）
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 bg-[#CFC9BC] border border-[#CFC9BC] gap-px">
            <div className="p-3.5 bg-[#FAF9F5]">
              <div className="text-xs font-sans text-[#636765]">凝胶强度</div>
              <div className="text-xl font-bold font-serif tabular-nums text-[#1A1C1B]">
                {res.gelStrengthG} <span className="text-xs font-normal text-[#636765]">g</span>
              </div>
            </div>
            <div className="p-3.5 bg-[#FAF9F5]">
              <div className="text-xs font-sans text-[#636765]">凝胶持水性 WHC</div>
              <div className="text-xl font-bold font-serif tabular-nums text-[#0E4D45]">
                {res.whcPct.toFixed(1)}%
              </div>
            </div>
          </div>
          <p className="text-xs sm:text-sm font-serif text-[#4F5451] leading-[1.65]">
            市售对照：凤球唛番茄沙司依托天然果胶 + 酸糖体系构建弱凝胶网络，保持顺滑挂壁与高持水性。
          </p>
        </div>
      </div>
    </div>
  );
}

/* ==================== EXP 6: Protein Functionality ==================== */
export function Exp6Apparatus() {
  const [tempC, setTempC] = useState<25 | 60 | 80 | 100>(25);
  const [ph, setPh] = useState<3.0 | 4.5 | 7.0 | 9.0>(7.0);

  const res = simulateProteinFunctionality(tempC, ph);
  const blueDepth = Math.max(0.15, Math.min(1, res.solubilityPct / 92));

  return (
    <div className="space-y-4">
      <div className="pb-3 border-b border-[#DDD7CB] text-sm font-sans font-bold text-[#1A1C1B]">
        交互实验台 · 大豆蛋白热/pH 调控与 G-250 / 乳化起泡测定
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div className="space-y-1.5">
          <div className="text-xs sm:text-sm font-sans font-bold text-[#4A4F4D]">热处理条件（15 min）</div>
          <div className="grid grid-cols-4 bg-[#CFC9BC] border border-[#CFC9BC] gap-px">
            {([25, 60, 80, 100] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTempC(t)}
                className={`py-2 min-h-[42px] text-xs sm:text-sm font-serif font-bold transition-colors ${
                  tempC === t
                    ? 'bg-[#0E4D45] text-white'
                    : 'bg-white text-[#3D4240] hover:bg-[#FAF9F5]'
                }`}
              >
                {t === 25 ? '未加热' : `${t}℃`}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="text-xs sm:text-sm font-sans font-bold text-[#4A4F4D]">溶液 pH（等电点 pI ≈ 4.5）</div>
          <div className="grid grid-cols-4 bg-[#CFC9BC] border border-[#CFC9BC] gap-px">
            {([3.0, 4.5, 7.0, 9.0] as const).map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => setPh(val)}
                className={`py-2 min-h-[42px] text-xs sm:text-sm font-serif font-bold transition-colors ${
                  ph === val
                    ? 'bg-[#1A1C1B] text-white'
                    : 'bg-white text-[#3D4240] hover:bg-[#FAF9F5]'
                }`}
              >
                pH {val}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
        <div className="sm:col-span-5 bg-[#FAF9F5] border border-[#CFC9BC] p-4 flex items-center justify-around">
          <div className="flex flex-col items-center gap-1.5">
            <svg viewBox="0 0 60 95" className="w-14 h-24" role="img" aria-label="考马斯亮蓝G-250比色皿">
              <rect x="12" y="8" width="36" height="78" fill="#FFFFFF" stroke="#1A1C1B" strokeWidth="1.3" />
              <rect x="14" y="26" width="32" height="58" fill="#234E8C" fillOpacity={blueDepth} />
              <text x="30" y="21" textAnchor="middle" fontSize="9.5" fill="#4A4F4D" fontFamily={SVG_FONT}>
                595nm
              </text>
            </svg>
            <span className="text-xs font-sans text-[#4A4F4D]">G-250 染色</span>
          </div>

          <div className="flex flex-col items-center gap-1.5">
            <svg viewBox="0 0 60 95" className="w-14 h-24" role="img" aria-label="蛋白起泡柱高度模拟">
              <rect x="14" y="8" width="32" height="78" fill="#FFFFFF" stroke="#1A1C1B" strokeWidth="1.3" />
              <rect x="15.5" y="64" width="29" height="20.5" fill="#EFE4C6" />
              <rect
                x="15.5"
                y={64 - (res.foamingPct / 100) * 48}
                width="29"
                height={(res.foamingPct / 100) * 48}
                fill="#E6EFEF"
                stroke="#8EB2AE"
                strokeWidth="0.9"
              />
            </svg>
            <span className="text-xs font-sans text-[#4A4F4D]">起泡柱高</span>
          </div>
        </div>

        <div className="sm:col-span-7 space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-3 bg-[#CFC9BC] border border-[#CFC9BC] gap-px">
            <div className="p-3 bg-[#FAF9F5]">
              <div className="text-xs font-sans text-[#636765]">蛋白溶解度</div>
              <div
                className={`text-xl font-bold font-serif tabular-nums ${
                  ph === 4.5 ? 'text-[#8E2420]' : 'text-[#0E4D45]'
                }`}
              >
                {res.solubilityPct.toFixed(1)}%
              </div>
            </div>
            <div className="p-3 bg-[#FAF9F5]">
              <div className="text-xs font-sans text-[#636765]">乳化活性 A500</div>
              <div className="text-xl font-bold font-serif tabular-nums text-[#1A1C1B]">
                {res.eaiA500.toFixed(3)}
              </div>
            </div>
            <div className="p-3 bg-[#FAF9F5]">
              <div className="text-xs font-sans text-[#636765]">起泡性</div>
              <div className="text-xl font-bold font-serif tabular-nums text-[#1A1C1B]">
                {res.foamingPct}%
              </div>
            </div>
          </div>

          <div className="p-3.5 bg-[#FAF9F5] border border-[#DDD7CB] text-xs sm:text-sm font-serif text-[#3D4240] leading-[1.7]">
            <strong className="font-sans text-[#1A1C1B]">工业加工对照：</strong>
            UHT 灭菌仙津豆奶（溶解度约 62%，均质防沉淀）；高埗矮仔肠（盐溶肌原纤维蛋白交联形成紧实弹性）。
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==================== EXP 7: Fresh-Cut Preservation ==================== */
export function Exp7Apparatus() {
  const [day, setDay] = useState<0 | 2 | 4 | 6>(4);
  const [factors, setFactors] = useState<PreservationFactors>({
    coating: true,
    antiBrowning: true,
    peWrap: true,
    cold4C: true,
  });

  const blank = simulatePreservation(day, {
    coating: false,
    antiBrowning: false,
    peWrap: false,
    cold4C: false,
  });
  const current = simulatePreservation(day, factors);

  const toggleFactor = (key: keyof PreservationFactors) => {
    setFactors((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#DDD7CB]">
        <div className="text-sm font-sans font-bold text-[#1A1C1B]">
          综合探究台 · 鲜切麻涌香蕉 / 大岭山荔枝 6 天保鲜多因子模拟
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setFactors({ coating: false, antiBrowning: true, peWrap: false, cold4C: false })}
            className="px-3 py-1.5 min-h-[40px] text-xs font-sans font-bold bg-[#F6F4EF] hover:bg-[#EBE7DD] text-[#3D4240] border border-[#C9C3B6]"
          >
            仅护色组
          </button>
          <button
            type="button"
            onClick={() => setFactors({ coating: true, antiBrowning: true, peWrap: true, cold4C: true })}
            className="px-3 py-1.5 min-h-[40px] text-xs font-sans font-bold bg-[#F0F7F5] hover:bg-[#E2ECE9] text-[#0E4D45] border border-[#0E4D45]/40"
          >
            复合协同组
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 bg-[#CFC9BC] border border-[#CFC9BC] gap-px">
        {[
          { key: 'antiBrowning' as const, label: 'VC + 柠檬酸护色' },
          { key: 'coating' as const, label: '海藻酸钠涂膜' },
          { key: 'peWrap' as const, label: 'PE 膜密封包装' },
          { key: 'cold4C' as const, label: '4℃ 低温冷藏' },
        ].map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => toggleFactor(item.key)}
            aria-pressed={factors[item.key]}
            className={`px-3 py-2.5 min-h-[48px] text-xs sm:text-sm font-sans transition-colors flex items-center justify-center gap-1.5 text-center leading-snug ${
              factors[item.key]
                ? 'bg-[#0E4D45] text-white font-bold'
                : 'bg-white text-[#4A4F4D] hover:bg-[#FAF9F5]'
            }`}
          >
            {item.key === 'cold4C' ? (
              <Snowflake className="w-4 h-4 shrink-0" aria-hidden="true" />
            ) : (
              <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
        <span className="text-xs sm:text-sm font-sans font-bold text-[#3D4240] shrink-0">观测天数：</span>
        <div className="grid grid-cols-4 bg-[#CFC9BC] border border-[#CFC9BC] gap-px flex-1">
          {([0, 2, 4, 6] as const).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDay(d)}
              className={`py-2 min-h-[42px] text-xs sm:text-sm font-serif font-bold transition-colors ${
                day === d
                  ? 'bg-[#1A1C1B] text-white'
                  : 'bg-white text-[#3D4240] hover:bg-[#FAF9F5]'
              }`}
            >
              第 {d} 天
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 bg-[#CFC9BC] border border-[#CFC9BC] gap-px">
        <div className="p-3.5 bg-[#FAF9F5]">
          <div className="text-xs font-sans text-[#636765]">失重率</div>
          <div className="mt-1 text-xl font-bold font-serif tabular-nums text-[#0E4D45]">
            {current.weightLossPct.toFixed(2)}%
          </div>
          <div className="text-xs font-serif text-[#737775] mt-0.5">空白: {blank.weightLossPct.toFixed(2)}%</div>
        </div>
        <div className="p-3.5 bg-[#FAF9F5]">
          <div className="text-xs font-sans text-[#636765]">褐变指数 BI</div>
          <div className="mt-1 text-xl font-bold font-serif tabular-nums text-[#1A1C1B]">
            {current.browningIndex.toFixed(1)}
          </div>
          <div className="text-xs font-serif text-[#737775] mt-0.5">空白: {blank.browningIndex.toFixed(1)}</div>
        </div>
        <div className="p-3.5 bg-[#FAF9F5]">
          <div className="text-xs font-sans text-[#636765]">果肉硬度</div>
          <div className="mt-1 text-xl font-bold font-serif tabular-nums text-[#1A1C1B]">
            {current.firmnessN.toFixed(1)} <span className="text-xs font-normal text-[#636765]">N</span>
          </div>
          <div className="text-xs font-serif text-[#737775] mt-0.5">空白: {blank.firmnessN.toFixed(1)} N</div>
        </div>
        <div className="p-3.5 bg-[#FAF9F5]">
          <div className="text-xs font-sans text-[#636765]">可溶性固形物</div>
          <div className="mt-1 text-xl font-bold font-serif tabular-nums text-[#1A1C1B]">
            {current.tssBrix.toFixed(1)} <span className="text-xs font-normal text-[#636765]">°Bx</span>
          </div>
          <div className="text-xs font-serif text-[#737775] mt-0.5">空白: {blank.tssBrix.toFixed(1)} °Bx</div>
        </div>
      </div>

      <div className="p-3.5 bg-[#FAF9F5] border border-[#CFC9BC] space-y-2">
        <div className="flex flex-wrap justify-between gap-1 text-xs sm:text-sm">
          <span className="font-sans font-bold text-[#3D4240]">当前方案综合保鲜度（第 {day} 天）</span>
          <span className="font-serif tabular-nums font-bold text-[#0E4D45]">
            {current.freshnessScore} / 100（空白对照：{blank.freshnessScore}）
          </span>
        </div>
        <div className="h-2 bg-[#E0DBD0] overflow-hidden">
          <div
            className="h-full bg-[#0E4D45] transition-all duration-200"
            style={{ width: `${current.freshnessScore}%` }}
          />
        </div>
      </div>
    </div>
  );
}

/* ==================== EXP 8: Byproduct Upcycling ==================== */
export function Exp8Apparatus() {
  const [byproduct, setByproduct] = useState<ByproductType>('tomato_pomace');
  const [additionPct, setAdditionPct] = useState<0 | 5 | 10 | 15>(5);

  const res = simulateByproductFormulation(byproduct, additionPct);

  const byproductMeta: Record<ByproductType, { label: string; product: string }> = {
    tomato_pomace: { label: '凤球唛番茄皮渣', product: '高膳食纤维饼干' },
    lychee_pericarp: { label: '大岭山荔枝壳/核', product: '多酚抗氧化可食膜' },
    sachima_crumbs: { label: '徐福记沙琪玛碎屑', product: '杂粮代餐能量棒' },
  };

  const scav = res.dpphScavengingPct / 100;
  const r = Math.round(109 + scav * 140);
  const g = Math.round(40 + scav * 195);
  const b = Math.round(217 - scav * 95);
  const dpphColor = `rgb(${r}, ${g}, ${b})`;

  const ratios: (0 | 5 | 10 | 15)[] = [0, 5, 10, 15];

  return (
    <div className="space-y-4">
      <div className="pb-3 border-b border-[#DDD7CB] text-sm font-sans font-bold text-[#1A1C1B]">
        创新设计台 · 副产物 DPPH 抗氧化测定与 0–15% 配方权衡优化
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 bg-[#CFC9BC] border border-[#CFC9BC] gap-px">
        {(Object.keys(byproductMeta) as ByproductType[]).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setByproduct(key)}
            className={`px-3.5 py-3 min-h-[54px] text-left transition-colors ${
              byproduct === key
                ? 'bg-[#F0F7F5] text-[#0A3D36] border-b-2 border-b-[#0E4D45]'
                : 'bg-white text-[#3D4240] hover:bg-[#FAF9F5]'
            }`}
          >
            <div className="text-sm font-sans font-bold">{byproductMeta[key].label}</div>
            <div className="text-xs font-serif text-[#5A5E5C] mt-0.5">→ {byproductMeta[key].product}</div>
          </button>
        ))}
      </div>

      <div className="space-y-1.5">
        <div className="flex justify-between text-xs sm:text-sm">
          <span className="font-sans font-bold text-[#3D4240]">副产物微粉添加比例</span>
          <span className="font-serif tabular-nums font-bold text-[#0E4D45]">{additionPct}%</span>
        </div>
        <div className="grid grid-cols-4 bg-[#CFC9BC] border border-[#CFC9BC] gap-px">
          {ratios.map((pct) => (
            <button
              key={pct}
              type="button"
              onClick={() => setAdditionPct(pct)}
              className={`py-2 px-1 min-h-[46px] text-xs sm:text-sm font-serif font-bold transition-colors flex flex-col sm:flex-row items-center justify-center leading-tight ${
                additionPct === pct
                  ? 'bg-[#1A1C1B] text-white'
                  : 'bg-white text-[#3D4240] hover:bg-[#FAF9F5]'
              }`}
            >
              <span>{pct}%</span>
              {pct === 0 && (
                <span
                  className={`text-xs font-sans font-normal sm:ml-0.5 ${
                    additionPct === pct ? 'text-[#DFDAD0]' : 'text-[#636765]'
                  }`}
                >
                  <span className="hidden sm:inline">（</span>空白<span className="hidden sm:inline">）</span>
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
        <div className="sm:col-span-4 bg-[#FAF9F5] border border-[#CFC9BC] p-3.5 flex flex-col items-center">
          <svg viewBox="0 0 80 96" className="w-20 h-24" role="img" aria-label="DPPH自由基清除褪色比色皿">
            <rect x="20" y="10" width="40" height="74" fill="#FFFFFF" stroke="#1A1C1B" strokeWidth="1.3" />
            <rect x="22" y="28" width="36" height="54" fill={dpphColor} />
            <text x="40" y="23" textAnchor="middle" fontSize="9.5" fill="#4A4F4D" fontFamily={SVG_FONT}>
              517nm
            </text>
          </svg>
          <div className="text-xs font-sans text-[#3D4240] mt-1.5 text-center">
            DPPH 清除率 <span className="font-serif font-bold text-[#0E4D45]">{res.dpphScavengingPct}%</span>
          </div>
        </div>

        <div className="sm:col-span-8 bg-[#FAF9F5] border border-[#CFC9BC] p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-1 text-xs font-sans text-[#4A4F4D] mb-1.5">
            <span>抗氧化活性（实线）与质构感官评分（虚线）</span>
            <span className="font-serif font-bold text-[#0E4D45]">最优区：5%–10%</span>
          </div>
          <svg viewBox="0 0 260 108" className="w-full h-auto" role="img" aria-label="0至15%添加量抗氧化与感官权衡曲线">
            <line x1="28" y1="10" x2="28" y2="86" stroke="#8C867A" strokeWidth="1" />
            <line x1="28" y1="86" x2="246" y2="86" stroke="#8C867A" strokeWidth="1" />
            <polyline
              fill="none"
              stroke="#0E4D45"
              strokeWidth="2"
              points={ratios
                .map((p, idx) => {
                  const x = 44 + idx * 62;
                  const y = 86 - (simulateByproductFormulation(byproduct, p).dpphScavengingPct / 100) * 72;
                  return `${x},${y}`;
                })
                .join(' ')}
            />
            <polyline
              fill="none"
              stroke="#2B5B84"
              strokeWidth="2"
              strokeDasharray="4 2"
              points={ratios
                .map((p, idx) => {
                  const x = 44 + idx * 62;
                  const y = 86 - (simulateByproductFormulation(byproduct, p).overallAcceptability / 100) * 72;
                  return `${x},${y}`;
                })
                .join(' ')}
            />
            {ratios.map((p, idx) => {
              const x = 44 + idx * 62;
              const v = simulateByproductFormulation(byproduct, p);
              const yAcc = 86 - (v.overallAcceptability / 100) * 72;
              return (
                <g key={p}>
                  <circle
                    cx={x}
                    cy={yAcc}
                    r={p === additionPct ? 4.4 : 2.5}
                    fill={p === additionPct ? '#2B5B84' : '#95B0C7'}
                  />
                  <text x={x} y="102" textAnchor="middle" fontSize="10.5" fill="#4A4F4D" fontFamily={SVG_FONT}>
                    {p}%
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 bg-[#CFC9BC] border border-[#CFC9BC] gap-px">
        <div className="p-3 bg-[#FAF9F5]">
          <div className="text-xs font-sans text-[#636765]">总酚含量 (GAE)</div>
          <div className="text-xl font-bold font-serif tabular-nums text-[#1A1C1B]">
            {res.totalPhenolsMgPerG.toFixed(2)} <span className="text-xs font-normal text-[#636765]">mg/g</span>
          </div>
        </div>
        <div className="p-3 bg-[#FAF9F5]">
          <div className="text-xs font-sans text-[#636765]">产品质构硬度</div>
          <div className="text-xl font-bold font-serif tabular-nums text-[#1A1C1B]">
            {res.hardnessN.toFixed(1)} <span className="text-xs font-normal text-[#636765]">N</span>
          </div>
        </div>
        <div className="p-3 bg-[#FAF9F5]">
          <div className="text-xs font-sans text-[#636765]">综合感官接受度</div>
          <div
            className={`text-xl font-bold font-serif tabular-nums ${
              res.overallAcceptability >= 84 ? 'text-[#0E4D45]' : 'text-[#8C5214]'
            }`}
          >
            {res.overallAcceptability} / 100
          </div>
        </div>
      </div>

      <div
        className={`p-3.5 border text-xs sm:text-sm font-serif flex items-start gap-2 leading-[1.7] ${
          additionPct === 15
            ? 'bg-[#FAF5EB] border-[#D4C3A3] text-[#5C3409]'
            : 'bg-[#F0F7F5] border-[#A8CCC4] text-[#0E3A34]'
        }`}
      >
        {additionPct === 15 ? (
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#8C5214]" aria-hidden="true" />
        ) : (
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#0E4D45]" aria-hidden="true" />
        )}
        <span>
          {additionPct === 15
            ? '15% 高添加量虽抗氧化最强，但面筋被稀释、硬度陡增至 ' + res.hardnessN.toFixed(1) + ' N 且色差明显变暗，综合接受度下降。'
            : additionPct === 5 || additionPct === 10
            ? `${additionPct}% 添加量在抗氧化功能强化与良好质构色泽之间达到理想平衡（仅限仪器与外观评价，实验室严禁试吃）。`
            : '0% 空白对照组用作色差 ΔE、硬度变化与功能增幅的基准参照。'}
        </span>
      </div>
    </div>
  );
}
