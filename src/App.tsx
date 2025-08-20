import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { Download, ChevronLeft, ChevronRight, CheckCircle2 } from "lucide-react";

// ---------- Helpers ----------
const Page = ({ children }: { children: React.ReactNode }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -10 }}
    transition={{ duration: 0.25 }}
    className="w-full max-w-5xl mx-auto"
  >
    {children}
  </motion.div>
);

const Section = ({ title, desc, children }: { title: string; desc?: string; children: React.ReactNode }) => (
  <Card className="mb-6">
    <CardHeader>
      <CardTitle className="text-xl">{title}</CardTitle>
      {desc && <p className="text-sm text-muted-foreground mt-1">{desc}</p>}
    </CardHeader>
    <CardContent>{children}</CardContent>
  </Card>
);

// ---------- Presets ----------
const INDUSTRIES = ["咖啡", "餐饮", "零售/商场", "酒店/度假", "健身", "美容/SPA", "办公/写字楼", "展览/快闪", "其他"];
const KEYWORDS = ["禅意", "都市", "复古", "自然", "高端/轻奢", "法式", "南法/地中海", "日式/和风", "热带/海滨", "中式/东方", "内蒙/民族", "商务", "亲子", "潮流"];
const AGE_GROUPS = ["0-6岁", "6-12岁", "12-18岁", "18-35岁", "35-50岁", "50岁以上"];
const POSITIONING = ["亲民", "中等", "高端"];
const STYLES = ["爵士", "Bossa", "House", "Lo-fi", "Neo-soul", "Pop", "Ambient", "World/民乐", "Lounge", "Nu-jazz"]; 
// 关键词 → 风格规则配置（可扩展）
const STYLE_RULES: Record<string, { ban?: string[]; add?: string[] }> = {
  "中式/东方": {
    ban: ["爵士", "Bossa", "Neo-soul", "Nu-jazz", "Lounge", "House", "Lo-fi"],
    add: ["中国风", "国风Hip-Hop", "国风电子"],
  },
  "自然": {
    ban: ["House", "Neo-soul", "Pop", "Nu-jazz", "爵士"],
  },
};
const EMOTIONS = ["放松","愉悦","活力","浪漫","禅意","治愈","清凉","温暖","高端","复古"];
const LANG_CHOICES = ["中文","粤语","英语","法语","西班牙语"];
const DEFAULT_SEGMENTS = [
  { id: "morning", name: "早", time: "10:00-12:00" },
  { id: "noon", name: "午", time: "12:00-14:00" },
  { id: "afternoon", name: "下午", time: "14:00-17:30" },
  { id: "evening", name: "晚", time: "17:30-21:30" },
  { id: "close", name: "闭店", time: "21:30-22:00" },
];

// ---------- Component ----------
export default function Wizard() {
  const [mode, setMode] = useState<"BASIC" | "PLUS">("BASIC");
  const [step, setStep] = useState(0);

  // 基本信息
  const [basic, setBasic] = useState({
    industry: "咖啡",
    brand: "",
    area: "",
    hours: "10:00-22:00",
    keywords: [] as string[],
    audience: { male: 50, female: 50, ages: [] as string[], position: "中等" as "亲民" | "中等" | "高端" },
  });

  // PLUS 数据结构：时段 + 每时段风格选择与配比
  const [segments, setSegments] = useState(DEFAULT_SEGMENTS);
  const [styleSelect, setStyleSelect] = useState<Record<string, string[]>>({}); // 每个时段选择了哪些风格
  const [styleMix, setStyleMix] = useState<Record<string, Record<string, number>>>({}); // 每个时段各风格比例
  const [energyMap, setEnergyMap] = useState<Record<string, number>>({}); // 每个时段能量 1-10
  const [emotionsMap, setEmotionsMap] = useState<Record<string, string[]>>({}); // 每个时段情绪关键词
  const [languagesMap, setLanguagesMap] = useState<Record<string, string[]>>({}); // 每个时段语言选择
  const [vocalsMap, setVocalsMap] = useState<Record<string, number>>({}); // 每个时段人声音量占比 0-100%
  const [references, setReferences] = useState<string[]>([""]); // 喜欢的音乐参考链接，最多5条

  const steps = useMemo(() => {
    const common = [
      { key: "intro", title: "选择模式", desc: "BASIC：快速收集。PLUS：精细控制每个维度。" },
      { key: "basic", title: "基本信息", desc: "行业、品牌、营业时间与客群。" },
    ];
    const plus = [
      { key: "segments", title: "时间分段（PLUS）", desc: "设置各营业时段（可编辑/新增/删除）。" },
      { key: "mix", title: "每时段风格比例（PLUS）", desc: "为每个时段选择风格并设置占比（合计=100%）。" },
    ];
    const finish = [{ key: "review", title: "预览与导出", desc: "确认信息并导出JSON。" }];
    return mode === "PLUS" ? [...common, ...plus, ...finish] : [...common, ...finish];
  }, [mode]);

  const progress = ((step + 1) / steps.length) * 100;
  const pageKey = steps[step]?.key;

  // 根据个性关键词动态调整可选风格（用于 PLUS / mix 页面）
  const allowedStyles = useMemo(() => {
    let list: string[] = [...STYLES];
    basic.keywords.forEach((kw) => {
      const rule = STYLE_RULES[kw];
      if (!rule) return;
      if (rule.ban?.length) list = list.filter((s) => !rule.ban!.includes(s));
      if (rule.add?.length) list = Array.from(new Set([...list, ...rule.add!]));
    });
    return list;
  }, [basic.keywords]);

  function next() { setStep((s) => Math.min(s + 1, steps.length - 1)); }
  function prev() { setStep((s) => Math.max(s - 1, 0)); }

  function exportJSON() {
    const data = { mode, basic, segments, styleSelect, styleMix, energyMap, emotionsMap, languagesMap, vocalsMap, references };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `音乐需求-${basic.brand || "未命名"}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-background to-muted/30 p-4 md:p-8">
      <div className="max-w-5xl mx-auto mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <CheckCircle2 className="h-6 w-6" />
          <h1 className="text-2xl font-semibold">AI 背景音乐需求向导 · 演示</h1>
        </div>
        <div className="text-sm text-muted-foreground">进度 {Math.round(progress)}%</div>
      </div>

      {/* 进度条 */}
      <div className="w-full h-2 bg-muted rounded-full overflow-hidden mb-6">
        <div className="h-full bg-primary" style={{ width: `${progress}%` }} />
      </div>

      <AnimatePresence mode="wait">
        <Page key={pageKey}>
          <div className="mb-4">
            <h2 className="text-xl font-medium">{steps[step]?.title}</h2>
            <p className="text-sm text-muted-foreground mt-1">{steps[step]?.desc}</p>
          </div>

          {pageKey === "intro" && (
            <Section title="选择向导模式" desc="BASIC 适合快速上手；PLUS 提供更细粒度控制。">
              <RadioGroup value={mode} onValueChange={(v) => setMode(v as any)} className="flex gap-6">
                <div className="flex items-center gap-2"><RadioGroupItem value="BASIC" id="m1" />BASIC（快速）</div>
                <div className="flex items-center gap-2"><RadioGroupItem value="PLUS" id="m2" />PLUS（专业）</div>
              </RadioGroup>
            </Section>
          )}

          {pageKey === "basic" && (
            <>
              <Section title="行业与品牌">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <div className="text-sm mb-2">行业</div>
                    <div className="flex flex-wrap gap-2">
                      {INDUSTRIES.map((ind) => (
                        <button
                          key={ind}
                          type="button"
                          onClick={() => setBasic({ ...basic, industry: ind })}
                          className={`px-3 py-1.5 rounded-2xl border text-sm ${basic.industry === ind ? "bg-primary text-primary-foreground border-primary" : "hover:bg-accent"}`}
                        >
                          {ind}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm mb-2">品牌/项目名称</div>
                    <Input placeholder="小果子·自然果汁（前滩店）" value={basic.brand} onChange={(e) => setBasic({ ...basic, brand: e.target.value })} />
                  </div>
                </div>
              </Section>

              <Section title="营业时间">
                <Input placeholder="10:00-22:00" value={basic.hours} onChange={(e) => setBasic({ ...basic, hours: e.target.value })} />
              </Section>

              <Section title="客群与定位（新版）">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <div className="text-sm mb-2">性别比例（%）</div>
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">男</span>
                        <Input type="number" value={basic.audience.male}
                          onChange={(e) => setBasic({ ...basic, audience: { ...basic.audience, male: Number(e.target.value || 0) } })} />
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">女</span>
                        <Input type="number" value={basic.audience.female}
                          onChange={(e) => setBasic({ ...basic, audience: { ...basic.audience, female: Number(e.target.value || 0) } })} />
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">两者之和建议≈100%（不强制校验）</p>
                  </div>
                  <div>
                    <div className="text-sm mb-2">定位</div>
                    <RadioGroup value={basic.audience.position} onValueChange={(v) => setBasic({ ...basic, audience: { ...basic.audience, position: v as any } })} className="flex gap-6">
                      {POSITIONING.map((p) => (
                        <div key={p} className="flex items-center gap-2"><RadioGroupItem value={p} id={`pos-${p}`} />{p}</div>
                      ))}
                    </RadioGroup>
                  </div>
                </div>
                <div className="mt-4">
                  <div className="text-sm mb-2">年龄区间（可多选）</div>
                  <div className="flex flex-wrap gap-2">
                    {AGE_GROUPS.map((g) => {
                      const on = basic.audience.ages.includes(g);
                      return (
                        <button key={g} type="button"
                          onClick={() => {
                            const set = new Set(basic.audience.ages);
                            if (set.has(g)) set.delete(g); else set.add(g);
                            setBasic({ ...basic, audience: { ...basic.audience, ages: Array.from(set) } });
                          }}
                          className={`px-3 py-1.5 rounded-2xl border text-sm ${on ? "bg-primary text-primary-foreground border-primary" : "hover:bg-accent"}`}
                        >{g}</button>
                      );
                    })}
                  </div>
                </div>
              </Section>

              <Section title="个性关键词" desc="可多选，最多5项">
                <div className="flex flex-wrap gap-2">
                  {KEYWORDS.map((kw) => {
                    const on = basic.keywords.includes(kw);
                    const disabled = !on && basic.keywords.length >= 5;
                    return (
                      <button key={kw} type="button"
                        onClick={() => {
                          let arr = [...basic.keywords];
                          if (on) arr = arr.filter((x) => x !== kw);
                          else if (!disabled) arr.push(kw);
                          setBasic({ ...basic, keywords: arr });
                        }}
                        className={`px-3 py-1.5 rounded-2xl border text-sm ${on ? "bg-primary text-primary-foreground border-primary" : disabled ? "opacity-40 cursor-not-allowed" : "hover:bg-accent"}`}
                      >{kw}</button>
                    );
                  })}
                </div>
              </Section>

              {mode === "PLUS" && (
                <Section title="喜欢的音乐参考（最多5条链接）" desc="支持：网易云、QQ音乐、Bilibili、YouTube、Spotify（粘贴歌曲/歌单/视频链接）">
                  {references.map((link, idx) => (
                    <div key={idx} className="flex items-center gap-2 mb-2">
                      <Input
                        placeholder={`参考链接 ${idx + 1}`}
                        value={link}
                        onChange={(e) => {
                          const arr = [...references];
                          arr[idx] = e.target.value;
                          setReferences(arr);
                        }}
                      />
                      <Button
                        variant="outline"
                        onClick={() => {
                          const arr = [...references];
                          arr.splice(idx, 1);
                          setReferences(arr.length ? arr : [""]);
                        }}
                      >删除</Button>
                    </div>
                  ))}
                  <div className="flex gap-2 mt-2">
                    <Button type="button" onClick={() => references.length < 5 && setReferences([...references, ""]) } disabled={references.length >= 5}>添加一个链接</Button>
                    <Button type="button" variant="ghost" onClick={() => setReferences([""])}>清空</Button>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">这些参考会在后台自动分析（风格/情绪/能量/语言），并用于后续每个时段的推荐风格。</p>
                </Section>
              )}
            </>
          )}

          {pageKey === "segments" && (
            <Section title="时间分段（可编辑）" desc="可直接编辑时段时间，或新增/删除时段。">
              <div className="grid gap-3">
                {segments.map((seg, idx) => (
                  <div key={seg.id} className="grid md:grid-cols-4 items-center gap-3 border rounded-xl p-3">
                    <div className="font-medium">{seg.name}</div>
                    <Input value={seg.time} onChange={(e) => {
                      const arr = [...segments];
                      arr[idx] = { ...seg, time: e.target.value };
                      setSegments(arr);
                    }} />
                    <Button variant="outline" onClick={() => {
                      const arr = segments.filter((s) => s.id !== seg.id);
                      setSegments(arr);
                      const { [seg.id]: _, ...restSel } = styleSelect; setStyleSelect(restSel);
                      const { [seg.id]: __, ...restMix } = styleMix; setStyleMix(restMix);
                    }}>删除</Button>
                    <div className="text-xs text-muted-foreground">示例：10:00-12:00</div>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex gap-3">
                <Button onClick={() => {
                  const id = `seg_${Date.now()}`;
                  setSegments([...segments, { id, name: `自定义${segments.length + 1}`, time: "" }]);
                }}>新增时段</Button>
              </div>
            </Section>
          )}

          {pageKey === "mix" && (
            <Section title="每时段风格比例" desc="为每个时段选择1-5个风格，并为所选风格设置占比，合计=100% 。">
              <div className="grid gap-6">
                {segments.map((seg) => {
                  const chosen = styleSelect[seg.id] || [];
                  const mix = styleMix[seg.id] || {};
                  const total = Object.values(mix).reduce((a, b) => a + (Number(b) || 0), 0);
                  return (
                    <Card key={seg.id}>
                      <CardHeader>
                        <CardTitle className="text-base">{seg.name}（{seg.time || "未设置时间"}）</CardTitle>
                      </CardHeader>
                      <CardContent>
                        {/* 能量滑条 */}
                        <div className="mb-4">
                          <div className="flex items-center justify-between mb-2">
                            <div className="text-sm">能量（从低到高）</div>
                            <div className="text-xs text-muted-foreground">{energyMap[seg.id] ?? 5}/10</div>
                          </div>
                          <Slider value={[energyMap[seg.id] ?? 5]} min={1} max={10} step={1}
                            onValueChange={(v) => setEnergyMap({ ...energyMap, [seg.id]: v[0] })} />
                        </div>

                        {/* 情绪关键词 */}
                        <div className="mb-4">
                          <div className="text-sm mb-2">情绪关键词（可多选，最多5项）</div>
                          <div className="flex flex-wrap gap-2">
                            {(EMOTIONS).map((emo) => {
                              const chosenEmos = emotionsMap[seg.id] || [];
                              const on = chosenEmos.includes(emo);
                              const disabled = !on && chosenEmos.length >= 5;
                              return (
                                <button key={emo} type="button"
                                  onClick={() => {
                                    let next = [...chosenEmos];
                                    if (on) next = next.filter((x) => x !== emo); else if (!disabled) next.push(emo);
                                    setEmotionsMap({ ...emotionsMap, [seg.id]: next });
                                  }}
                                  className={`px-3 py-1.5 rounded-2xl border text-sm ${on ? "bg-primary text-primary-foreground border-primary" : disabled ? "opacity-40 cursor-not-allowed" : "hover:bg-accent"}`}
                                >{emo}</button>
                              );
                            })}
                          </div>
                        </div>

                        {/* 语言/地域选择 */}
                        <div className="mb-4">
                          <div className="text-sm mb-2">语言/地域（可多选）</div>
                          <div className="flex flex-wrap gap-2">
                            {LANG_CHOICES.map((lang) => {
                              const chosenLangs = languagesMap[seg.id] || [];
                              const on = chosenLangs.includes(lang);
                              return (
                                <button key={lang} type="button"
                                  onClick={() => {
                                    const set = new Set(chosenLangs);
                                    if (set.has(lang)) set.delete(lang); else set.add(lang);
                                    setLanguagesMap({ ...languagesMap, [seg.id]: Array.from(set) });
                                  }}
                                  className={`px-3 py-1.5 rounded-2xl border text-sm ${on ? "bg-primary text-primary-foreground border-primary" : "hover:bg-accent"}`}
                                >{lang}</button>
                              );
                            })}
                          </div>
                        </div>

                        {/* 人声比例 */}
                        <div className="mb-6">
                          <div className="flex items-center justify-between mb-2">
                            <div className="text-sm">人声比例</div>
                            <div className="text-xs text-muted-foreground">{vocalsMap[seg.id] ?? 0}%</div>
                          </div>
                          <Slider value={[vocalsMap[seg.id] ?? 0]} min={0} max={100} step={1}
                            onValueChange={(v) => setVocalsMap({ ...vocalsMap, [seg.id]: v[0] })} />
                        </div>

                        <div className="mb-3 text-sm text-muted-foreground">选择风格（最多5项）</div>
                        <div className="flex flex-wrap gap-2 mb-4">
                          {allowedStyles.map((st) => {
                            const on = chosen.includes(st);
                            const disabled = !on && chosen.length >= 5;
                            return (
                              <button key={st} type="button"
                                onClick={() => {
                                  let next = [...chosen];
                                  if (on) next = next.filter((x) => x !== st); else if (!disabled) next.push(st);
                                  setStyleSelect({ ...styleSelect, [seg.id]: next });
                                  const nextMix = { ...(styleMix[seg.id] || {}) };
                                  if (!on && !disabled) nextMix[st] = nextMix[st] ?? 0;
                                  if (on) delete nextMix[st];
                                  setStyleMix({ ...styleMix, [seg.id]: nextMix });
                                }}
                                className={`px-3 py-1.5 rounded-2xl border text-sm ${on ? "bg-primary text-primary-foreground border-primary" : disabled ? "opacity-40 cursor-not-allowed" : "hover:bg-accent"}`}
                              >{st}</button>
                            );
                          })}
                        </div>

                        {!!chosen.length && (
                          <>
                            <div className="text-sm mb-2">为所选风格设置占比（%）</div>
                            <div className="grid md:grid-cols-2 gap-3">
                              {chosen.map((st) => (
                                <div key={st} className="flex items-center gap-2">
                                  <div className="w-28 text-sm text-muted-foreground">{st}</div>
                                  <Input type="number" value={mix[st] ?? 0}
                                    onChange={(e) => {
                                      const val = Math.max(0, Math.min(100, Number(e.target.value || 0)));
                                      setStyleMix({ ...styleMix, [seg.id]: { ...mix, [st]: val } });
                                    }} />
                                  <span className="text-sm">%</span>
                                </div>
                              ))}
                            </div>
                            <div className="flex items-center gap-3 mt-3 text-sm">
                              <div>当前合计：<span className={total === 100 ? "text-green-600" : "text-red-600"}>{total}%</span></div>
                              <Button variant="outline" onClick={() => {
                                const n = chosen.length || 1;
                                const even = Math.floor(100 / n);
                                const rest = 100 - even * (n - 1);
                                const obj: Record<string, number> = {};
                                chosen.forEach((st, i) => { obj[st] = i === n - 1 ? rest : even; });
                                setStyleMix({ ...styleMix, [seg.id]: obj });
                              }}>一键均分</Button>
                            </div>
                          </>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </Section>
          )}

          {pageKey === "review" && (
            <Section title="确认与导出">
              <pre className="bg-muted rounded-xl p-4 overflow-x-auto text-xs max-h-96">
{JSON.stringify({ mode, basic, segments, styleSelect, styleMix, energyMap, emotionsMap, languagesMap, vocalsMap, references }, null, 2)}
              </pre>
              <div className="flex gap-3 mt-4">
                <Button onClick={exportJSON}><Download className="h-4 w-4 mr-2"/>导出 JSON</Button>
              </div>
            </Section>
          )}

          {/* 导航 */}
          <div className="flex justify-between mt-6">
            <Button variant="outline" onClick={prev} disabled={step === 0}><ChevronLeft className="h-4 w-4 mr-1"/>上一步</Button>
            <Button onClick={next} disabled={step === steps.length - 1}>{step === steps.length - 2 ? "去预览" : "下一步"}<ChevronRight className="h-4 w-4 ml-1"/></Button>
          </div>
        </Page>
      </AnimatePresence>

      <div className="text-center text-xs text-muted-foreground mt-6">演示版 · 支持 BASIC/PLUS · 每一步单独一页 · 可导出 JSON</div>
    </div>
  );
}
