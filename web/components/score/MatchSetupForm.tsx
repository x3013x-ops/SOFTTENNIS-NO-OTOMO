"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { MatchInfo } from "@/lib/types";
import { DEFAULT_MATCH_INFO } from "@/lib/types";
import { MATCH_INFO_SESSION_KEY } from "@/lib/constants/shots";
import {
  COURT_TYPES,
  GAME_FORMATS,
  WIND_POWERS,
} from "@/lib/constants/shots";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/PageHeader";

export function MatchSetupForm() {
  const router = useRouter();
  const [info, setInfo] = useState<MatchInfo>({ ...DEFAULT_MATCH_INFO });

  const update = <K extends keyof MatchInfo>(key: K, value: MatchInfo[K]) => {
    setInfo((prev) => ({ ...prev, [key]: value }));
  };

  const startMatch = () => {
    sessionStorage.setItem(MATCH_INFO_SESSION_KEY, JSON.stringify(info));
    router.push("/score/record");
  };

  return (
    <div>
      <PageHeader title="QUICK SETUP" description="試合前の設定" />
      <form
        className="space-y-4 px-4 py-4 pb-8"
        onSubmit={(e) => {
          e.preventDefault();
          startMatch();
        }}
      >
        <fieldset className="space-y-3 rounded-xl border border-app-border bg-app-surface p-4">
          <legend className="text-sm font-bold text-yellow-400">大会・試合情報</legend>
          <input
            className="field-input"
            placeholder="大会名・試合名"
            value={info.matchName}
            onChange={(e) => update("matchName", e.target.value)}
          />
          <Segmented
            label="種目"
            options={["ダブルス", "シングルス"]}
            value={info.eventType}
            onChange={(v) => update("eventType", v as 0 | 1)}
          />
          <SelectField
            label="コート"
            value={info.courtType}
            options={COURT_TYPES.map((l, i) => ({ value: i, label: l }))}
            onChange={(v) => update("courtType", Number(v) as MatchInfo["courtType"])}
          />
          <SelectField
            label="ゲーム数"
            value={info.gameFormat}
            options={GAME_FORMATS.map((g) => ({ value: g.value, label: g.label }))}
            onChange={(v) => update("gameFormat", Number(v) as MatchInfo["gameFormat"])}
          />
          <SelectField
            label="風の強さ"
            value={info.windPower}
            options={WIND_POWERS.map((l, i) => ({ value: i, label: l }))}
            onChange={(v) => update("windPower", Number(v) as MatchInfo["windPower"])}
          />
        </fieldset>

        <PlayerSection
          title="自ペア (手前)"
          titleClass="text-blue-400"
          backName={info.myBackName}
          backClub={info.myBackClub}
          frontName={info.myFrontName}
          frontClub={info.myFrontClub}
          backHand={info.myBackHand}
          frontHand={info.myFrontHand}
          onBackName={(v) => update("myBackName", v)}
          onBackClub={(v) => update("myBackClub", v)}
          onFrontName={(v) => update("myFrontName", v)}
          onFrontClub={(v) => update("myFrontClub", v)}
          onBackHand={(v) => update("myBackHand", v)}
          onFrontHand={(v) => update("myFrontHand", v)}
        />

        <PlayerSection
          title="相手ペア (奥)"
          titleClass="text-red-400"
          backName={info.oppBackName}
          backClub={info.oppBackClub}
          frontName={info.oppFrontName}
          frontClub={info.oppFrontClub}
          backHand={info.oppBackHand}
          frontHand={info.oppFrontHand}
          onBackName={(v) => update("oppBackName", v)}
          onBackClub={(v) => update("oppBackClub", v)}
          onFrontName={(v) => update("oppFrontName", v)}
          onFrontClub={(v) => update("oppFrontClub", v)}
          onBackHand={(v) => update("oppBackHand", v)}
          onFrontHand={(v) => update("oppFrontHand", v)}
        />

        <fieldset className="space-y-3 rounded-xl border border-app-border bg-app-surface p-4">
          <legend className="text-sm font-bold text-yellow-400">トス結果 (自ペア)</legend>
          <Segmented
            label="トス"
            options={["サーブ", "レシーブ"]}
            value={info.tossResult}
            onChange={(v) => update("tossResult", v as 0 | 1)}
          />
        </fieldset>

        <Button type="submit" fullWidth variant="yellow">
          試合開始
        </Button>
      </form>
    </div>
  );
}

function PlayerSection(props: {
  title: string;
  titleClass: string;
  backName: string;
  backClub: string;
  frontName: string;
  frontClub: string;
  backHand: 0 | 1;
  frontHand: 0 | 1;
  onBackName: (v: string) => void;
  onBackClub: (v: string) => void;
  onFrontName: (v: string) => void;
  onFrontClub: (v: string) => void;
  onBackHand: (v: 0 | 1) => void;
  onFrontHand: (v: 0 | 1) => void;
}) {
  return (
    <fieldset className="space-y-3 rounded-xl border border-app-border bg-app-surface p-4">
      <legend className={`text-sm font-bold ${props.titleClass}`}>{props.title}</legend>
      <input className="field-input" placeholder="正クロス 氏名" value={props.backName} onChange={(e) => props.onBackName(e.target.value)} />
      <input className="field-input" placeholder="正クロス 所属クラブ" value={props.backClub} onChange={(e) => props.onBackClub(e.target.value)} />
      <Segmented label="利き手" options={["右利き", "左利き"]} value={props.backHand} onChange={(v) => props.onBackHand(v as 0 | 1)} />
      <input className="field-input" placeholder="逆クロス 氏名" value={props.frontName} onChange={(e) => props.onFrontName(e.target.value)} />
      <input className="field-input" placeholder="逆クロス 所属クラブ" value={props.frontClub} onChange={(e) => props.onFrontClub(e.target.value)} />
      <Segmented label="利き手" options={["右利き", "左利き"]} value={props.frontHand} onChange={(v) => props.onFrontHand(v as 0 | 1)} />
    </fieldset>
  );
}

function Segmented({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: string[];
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div>
      <span className="text-xs text-app-text-muted">{label}</span>
      <div className="mt-1 flex gap-1 rounded-lg bg-black/30 p-1">
        {options.map((opt, i) => (
          <button
            key={opt}
            type="button"
            onClick={() => onChange(i)}
            className={`flex-1 rounded-md py-2 text-xs font-semibold ${
              value === i ? "bg-app-accent text-white" : "text-app-text-muted"
            }`}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}

function SelectField({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: number;
  options: { value: number; label: string }[];
  onChange: (v: string) => void;
}) {
  return (
    <label className="block">
      <span className="text-xs text-app-text-muted">{label}</span>
      <select
        className="field-input mt-1"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}
