"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Logo from "@/components/Logo";
import { db } from "@/lib/db";
import { scribeToSOAP } from "@/lib/ai";

// SMART TELEHEALTH CONSOLE — simulated (fabricated for demo).
// Split-screen: video left (LiveKit/SRTP in production), live AI scribe right.
// A fabricated transcript streams in real time; on "End session" it is turned into a
// SOAP draft the clinician reviews and signs. Zero raw audio is retained — the scribe
// works transiently in memory, mirroring the production zero-retention posture.

const SCRIPT = [
  { who: "Dr.", text: "Hi, thanks for joining. What's been going on?" },
  { who: "Pt.", text: "I've had burning when I pee for about two days, and I keep feeling like I need to go." },
  { who: "Dr.", text: "Any fever, back pain or blood that you've noticed?" },
  { who: "Pt.", text: "No fever, no back pain. Maybe a little cloudy." },
  { who: "Dr.", text: "Any allergies, or medications you take regularly?" },
  { who: "Pt.", text: "No allergies, and I'm not on anything regular." },
  { who: "Dr.", text: "On examination you appear well and you're afebrile. This looks like an uncomplicated urinary tract infection." },
  { who: "Dr.", text: "Plan is to prescribe nitrofurantoin twice daily for five days, advise plenty of fluids, and follow up if it's not improving in 48 hours." },
];
type Phase = "lobby" | "live" | "review" | "signed";
const FIELDS = ["subjective", "objective", "assessment", "plan"] as const;

export default function TelehealthPage() {
  const [name, setName] = useState("Patient");
  const [phase, setPhase] = useState<Phase>("lobby");
  const [shown, setShown] = useState(0);
  const [secs, setSecs] = useState(0);
  const [soap, setSoap] = useState({ subjective: "", objective: "", assessment: "", plan: "" });
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  // real camera/mic via native getUserMedia — no third-party SDK
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [mediaErr, setMediaErr] = useState<string | null>(null);
  const [audioOnly, setAudioOnly] = useState(false);
  const localVideo = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search).get("name");
    if (p) queueMicrotask(() => setName(p));
  }, []);
  useEffect(() => { if (localVideo.current && stream) localVideo.current.srcObject = stream; }, [stream, phase]);
  useEffect(() => () => { stream?.getTracks().forEach((t) => t.stop()); }, [stream]);

  const enableMedia = async () => {
    setMediaErr(null);
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { width: 1280, height: 720 }, audio: true });
      setStream(s);
    } catch (e) {
      const name = (e as DOMException).name;
      if (name === "OverconstrainedError") {
        // fall back to standard definition, then audio-only, to keep the visit alive
        try { setStream(await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 }, audio: true })); return; }
        catch { try { setStream(await navigator.mediaDevices.getUserMedia({ audio: true })); setAudioOnly(true); return; } catch {} }
        setMediaErr("Your device can't meet the video settings. Continue audio-only to keep the visit active.");
      } else if (name === "NotAllowedError") setMediaErr("Camera access blocked. Click the lock icon in your browser's address bar, allow camera & microphone, then try again.");
      else if (name === "NotReadableError") setMediaErr("Your camera is in use by another app (Zoom, Teams, FaceTime…). Close it and try again.");
      else setMediaErr("Couldn't reach your camera or microphone. Check your device permissions and try again.");
    }
  };
  const stopMedia = () => { stream?.getTracks().forEach((t) => t.stop()); };
  // live transcript + call timer
  useEffect(() => {
    if (phase !== "live") return;
    const t = setInterval(() => { setShown((n) => Math.min(n + 1, SCRIPT.length)); setSecs((s) => s + 2); }, 1900);
    timer.current = t;
    return () => clearInterval(t);
  }, [phase]);

  const endSession = () => {
    if (timer.current) clearInterval(timer.current);
    setShown(SCRIPT.length);
    const transcript = SCRIPT.map((l) => l.text).join(" ");
    setSoap(scribeToSOAP(transcript).output);
    setPhase("review");
    stopMedia();
    db.log("Telehealth session ended — AI scribe drafted note", name, "Dr. A. Okafor · Physician");
  };
  const sign = () => { setPhase("signed"); db.log("Clinical note signed", `${name} · via telehealth`, "Dr. A. Okafor · Physician"); };

  const mm = String(Math.floor(secs / 60)).padStart(2, "0");
  const ss = String(secs % 60).padStart(2, "0");
  const initials = name.split(" ").map((x) => x[0]).join("").slice(0, 2).toUpperCase();

  return (
    <div className="min-h-screen bg-ink flex flex-col">
      <div className="flex items-center justify-between px-5 py-3 border-b border-white/10">
        <Logo variant="cream" priority className="h-9" />
        <span className="text-xs text-[#b3a998]">Smart telehealth · <span className="text-[#dcae93]">simulated</span></span>
        <Link href="/staff" className="text-sm font-semibold text-[#b3a998] hover:text-white">Exit →</Link>
      </div>

      <div className="flex-1 grid lg:grid-cols-[2fr_3fr] gap-0">
        {/* VIDEO (40%) */}
        <div className="relative bg-[#15130f] min-h-[340px] flex items-center justify-center p-4">
          {phase === "lobby" ? (
            <div className="w-full max-w-[320px] text-center">
              {!stream && !mediaErr && (
                <>
                  <div className="w-24 h-24 rounded-full bg-clay/30 text-[#dcae93] flex items-center justify-center font-serif text-3xl mx-auto mb-4">{initials}</div>
                  <div className="text-[#e7ddcf] font-semibold mb-1">Device check</div>
                  <p className="text-xs text-[#8a8174] mb-5">We&apos;ll ask your browser for camera &amp; microphone access. Nothing is recorded.</p>
                  <button onClick={enableMedia} className="px-4 py-2.5 rounded-lg bg-clay text-white text-sm font-semibold">Enable camera &amp; microphone</button>
                </>
              )}
              {mediaErr && (
                <div className="rounded-xl bg-[#2a1715] border border-[#7a3a30] p-4 text-left">
                  <div className="text-[#f0997b] font-semibold text-sm mb-1">Can&apos;t start your devices</div>
                  <p className="text-xs text-[#d8b4ab] mb-4">{mediaErr}</p>
                  <div className="flex gap-2">
                    <button onClick={enableMedia} className="px-3 py-2 rounded-lg bg-clay text-white text-xs font-semibold">Try again</button>
                    <button onClick={() => setPhase("live")} className="px-3 py-2 rounded-lg bg-white/10 text-[#e7ddcf] text-xs font-semibold">Continue without camera</button>
                  </div>
                </div>
              )}
              {stream && (
                <>
                  <video ref={localVideo} autoPlay muted playsInline className="w-full aspect-video rounded-xl object-cover bg-black mb-3" />
                  <div className="text-xs text-[#8a8174] mb-4">{audioOnly ? "Audio-only — no camera detected." : "Camera & mic ready."}</div>
                  <button onClick={() => setPhase("live")} className="px-4 py-2.5 rounded-lg bg-clay text-white text-sm font-semibold">Start session</button>
                </>
              )}
            </div>
          ) : (
            <>
              <div className="text-center">
                <div className="w-24 h-24 rounded-full bg-clay/30 text-[#dcae93] flex items-center justify-center font-serif text-3xl mx-auto mb-3">{initials}</div>
                <div className="text-[#e7ddcf] font-semibold">{name}</div>
                <div className="text-xs text-[#8a8174] mt-1"><span className="inline-block w-1.5 h-1.5 rounded-full bg-[#5ec27a] align-middle mr-1.5" />Connected · {mm}:{ss}</div>
              </div>
              {/* real self-view (local camera) */}
              {stream && !audioOnly
                ? <video ref={localVideo} autoPlay muted playsInline className="absolute bottom-4 right-4 w-28 h-20 rounded-lg object-cover bg-black border border-white/10" />
                : <div className="absolute bottom-4 right-4 w-28 h-20 rounded-lg bg-[#2a2723] border border-white/10 flex items-center justify-center text-[10px] text-[#8a8174]">You · Dr.</div>}
              {phase === "live" && <div className="absolute bottom-4 left-1/2 -translate-x-1/2"><button onClick={endSession} className="px-3 h-9 rounded-full bg-[#c0392b] text-white text-xs font-semibold">End session</button></div>}
            </>
          )}
          <div className="absolute top-4 left-4 text-[10px] text-[#8a8174] font-mono">SRTP/DTLS · zero-retention scribe · proprietary SFU (sim)</div>
        </div>

        {/* CHART + SCRIBE (60%) */}
        <div className="bg-surface p-5 overflow-y-auto">
          <div className="flex items-center justify-between mb-3">
            <h1 className="text-lg">Encounter · {name}</h1>
            {phase === "live" && <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-clay-soft text-clay-dark">● recording scribe</span>}
            {phase === "review" && <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#FBF0DC] text-[#9A6A1E]">AI draft — review</span>}
            {phase === "signed" && <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#E6F0F5] text-[#3B6E86]">Signed ✓</span>}
          </div>

          {/* live transcript */}
          <div className="card p-3.5 mb-4">
            <div className="text-xs font-bold uppercase tracking-wide text-muted mb-2">Live transcript</div>
            <div className="space-y-1.5 max-h-[160px] overflow-y-auto text-sm">
              {SCRIPT.slice(0, shown).map((l, i) => (
                <div key={i}><span className={`font-semibold ${l.who === "Dr." ? "text-clay-dark" : "text-ink"}`}>{l.who}</span> <span className="text-body">{l.text}</span></div>
              ))}
              {phase === "live" && <div className="text-muted text-xs animate-pulse">listening…</div>}
            </div>
          </div>

          {/* SOAP — auto-populated, highlighted, then signed */}
          <div className="card p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="text-sm font-bold text-ink">Clinical note (SOAP)</div>
              {phase === "review" && <span className="text-[11px] font-semibold text-clay-dark">AI-suggested — yellow fields. Edit, then sign.</span>}
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              {FIELDS.map((k) => (
                <div className="field" key={k}>
                  <label className="capitalize">{k}</label>
                  <textarea rows={3} value={soap[k]} disabled={phase === "signed"}
                    onChange={(e) => setSoap({ ...soap, [k]: e.target.value })}
                    className={phase === "review" && soap[k] ? "!bg-[#FCF6E3] !border-[#E8D9B0]" : ""} />
                </div>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              {phase === "live" && <span className="text-sm text-muted">End the session to generate the note.</span>}
              {phase === "review" && <button onClick={sign} className="btn btn-sm">Approve &amp; sign note</button>}
              {phase === "signed" && <span className="text-sm font-semibold text-[#3B6E86]">Demo note approved in this browser only. No EMR or FHIR request was sent.</span>}
            </div>
          </div>

          <p className="text-[11px] text-muted mt-4">The device check uses the browser&apos;s media API. This demonstration does not connect another participant, transmit or record media, call an AI service, or create a clinical record. A production video and clinical-documentation architecture remains an owner, security, vendor, and clinical decision.</p>
        </div>
      </div>
    </div>
  );
}
