"""Step 1. Voice-over: one WAV per video + the start time of every sentence (subtitles, transcript, scenes).

Voices: Qwen3-TTS 1.7B (Apache 2.0) speaking with the timbre of two recordings published by Kyutai: a man, reader 4482 of the
CML-TTS corpus (CC BY 4.0, credited on the site), and a woman, "developpeuse" (CC0). They take turns: one video out of
two each, in the order of the site.
A video is read in one go, so the intonation runs on from one sentence to the next. Several takes are made, the one
in which speech recognition finds the most words of the script is kept (then the one closest to 3 words a second),
and every word is placed in time.
The take itself is never cut nor stretched: shortening a pause cuts the breath inside it, and it can be heard.

  python scripts/videos/voix.py prises <voice folder> <reference folder> [shorts/bourses,...]   the takes
  python scripts/videos/voix.py choix  <voice folder> [shorts/bourses,...]                      best take, timings
"""
import difflib
import json
import re
import subprocess
import sys
import unicodedata
from pathlib import Path

import numpy as np
import soundfile as sf
import torch
import torchaudio

ICI = Path(__file__).resolve().parent
PRISES, LOT = 3, 6
# File in the reference folder, and what is said in it
REFERENCES = {
    "homme": ("4482_3103_000063-0001_enhanced.wav",
              "Tout le monde sait que les poissons forment la quatrième et dernière classe de l'embranchement des vertébrés."),
    "femme": ("developpeuse-3.wav",
              "Je n'ai pas vraiment de grands souvenirs, pour être très honnête. Mais c'était sympa. Moi, j'aimais bien l'école, "
              "donc ça va. Très, très bonne question. Je n'ai aucun souvenir. Je peux faire la liste des poésies que j'ai "
              "apprises. Les fables de La Fontaine, ça, c'est sûr."),
}

etape, dossier = sys.argv[1], Path(sys.argv[2])
filtre = sys.argv[4 if etape == "prises" else 3:]
code = """
const { DECRYPTAGES, SHORTS } = await import('./scripts.mjs');
const { affichage } = await import('./affichage.mjs');
const phrases = (t) => t.match(/[^.!?]+[.!?]+/g).map((p) => p.trim()).map((dit) => ({ dit, texte: affichage(dit) }));
const films = Object.entries({ decryptages: DECRYPTAGES, shorts: SHORTS }).flatMap(([g, x]) =>
  Object.entries(x).map(([id, s], i) => ({ cle: `${g}/${id}`, voix: i % 2 ? 'femme' : 'homme', scenes: s.map(([t]) => phrases(t)) })));
console.log(JSON.stringify(films));
"""
films = json.loads(subprocess.run(["node", "--input-type=module", "-e", code], cwd=ICI, capture_output=True, check=True).stdout.decode("utf-8"))
if filtre:
    films = [f for f in films if f["cle"] in filtre[0].split(",")]


def prises():
    from qwen_tts import Qwen3TTSModel

    modele = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map="cuda:0", dtype=torch.bfloat16, attn_implementation="sdpa")
    for qui, (fichier, dit) in REFERENCES.items():
        lire(modele, modele.create_voice_clone_prompt(ref_audio=str(Path(sys.argv[3]) / fichier), ref_text=dit), [f for f in films if f["voix"] == qui])


def lire(modele, voix, films):
    travail = [(f["cle"], f"{f['voix']}-{n}", " ".join(p["dit"] for s in f["scenes"] for p in s)) for f in films for n in range(PRISES)]
    travail = [t for t in travail if not (dossier / "prises" / f"{t[0]}-{t[1]}.wav").exists()]
    travail.sort(key=lambda t: len(t[2]))  # same lengths together: less waiting inside a batch
    for i in range(0, len(travail), LOT):
        lot = travail[i:i + LOT]
        torch.manual_seed(2027 + i)
        sons, sr = modele.generate_voice_clone(text=[t for *_, t in lot], language=["French"] * len(lot), voice_clone_prompt=voix, max_new_tokens=1400)
        for (cle, n, _), son in zip(lot, sons):
            sortie = dossier / "prises" / f"{cle}-{n}.wav"
            sortie.parent.mkdir(parents=True, exist_ok=True)
            sf.write(sortie, son, sr)
        print(f"{min(i + LOT, len(travail))}/{len(travail)}", [f"{c}-{n} {len(s) / sr:.0f}s" for (c, n, _), s in zip(lot, sons)], flush=True)


def lettres(mot):
    return re.sub(r"[^a-z]", "", unicodedata.normalize("NFD", mot.lower().replace("œ", "oe")).encode("ascii", "ignore").decode())


def mots(texte):
    texte = unicodedata.normalize("NFKC", texte).lower().replace("’", "'").replace("-", " ")
    return re.sub(r"[^\w%]+", " ", re.sub(r"(\d) (?=\d{3}\b)", r"\1", texte)).split()


def choix():
    from transformers import pipeline

    oreille = pipeline("automatic-speech-recognition", "openai/whisper-large-v3-turbo", dtype=torch.float16, device="cuda")
    aligneur = torchaudio.pipelines.MMS_FA
    modele, jetons, aligner = aligneur.get_model(with_star=False).cuda(), aligneur.get_tokenizer(), aligneur.get_aligner()

    for f in films:
        phrases = [(i, j, p) for i, s in enumerate(f["scenes"]) for j, p in enumerate(s)]
        attendu = mots(" ".join(p["texte"] for *_, p in phrases))
        notes = []
        for n in range(PRISES):
            x, sr = sf.read(dossier / "prises" / f"{f['cle']}-{f['voix']}-{n}.wav", dtype="float32")
            y = torchaudio.functional.resample(torch.tensor(x), sr, 16000)
            dit = mots(oreille({"raw": y.numpy(), "sampling_rate": 16000}, return_timestamps=True, generate_kwargs={"language": "fr"})["text"])
            m = difflib.SequenceMatcher(None, attendu, dit, autojunk=False)
            ecarts = [f"{' '.join(attendu[a:b])} > {' '.join(dit[c:d])}" for op, a, b, c, d in m.get_opcodes() if op != "equal"]
            vitesse = sum(len(p["dit"].split()) for *_, p in phrases) / (len(x) / sr)
            notes.append((round(m.ratio(), 3), -abs(vitesse - 3), n, x, y, ecarts))
        note, _, n, x, y, ecarts = max(notes, key=lambda t: t[:2])

        # Where each word is said
        listes = [[lettres(w) for w in re.split(r"[\s'’]+", p["dit"]) if lettres(w)] for *_, p in phrases]
        with torch.inference_mode():
            emission, _ = modele(y[None].cuda())
            places = aligner(emission[0], jetons([w for l in listes for w in l]))
        pas = len(x) / emission.shape[1]
        bornes, k = [], 0
        for l in listes:
            bornes.append((int(places[k][0].start * pas), int(places[k + len(l) - 1][-1].end * pas)))
            k += len(l)

        # A sentence starts and ends where the sound does: the aligner is a little late, and stops before the last breath of a word
        h = sr // 100
        fort = np.sqrt(np.convolve(x ** 2, np.ones(2 * h) / (2 * h), "same"))[::h]
        bas = fort < max(0.004, np.percentile(fort, 90) * 0.035)
        AVANT, APRES = 0.5, 2.6  # silence added before the first word and after the last one
        def recaler(p, sens):
            """Moves a position to the edge of the word, 0.15 s away at most."""
            for d in range(15):
                k = p // h + sens * d
                if not 0 <= k < len(bas) or bas[k]:
                    return p + sens * d * h
            return p
        temps = [(recaler(a, -1) / sr + AVANT, recaler(b, 1) / sr + AVANT) for a, b in bornes]
        lignes = [{"t": round(a, 2), "fin": round(b, 2), "dit": p["dit"], "texte": p["texte"]} for (a, b), (*_, p) in zip(temps, phrases)]
        scenes, pauses = [0], []
        for q in range(1, len(phrases)):
            pauses.append(temps[q][0] - temps[q - 1][1])
            if phrases[q][0] != phrases[q - 1][0]:
                scenes.append(round(temps[q][0] - 0.35, 3))
        total = len(x) / sr + AVANT
        scenes.append(max(temps[-1][1] + 0.4, total))  # the sources scene

        # One gain for the whole take (-16 LUFS), peaks rounded off: no level pumping on the breaths
        x = x * 10 ** ((-16 - torchaudio.functional.loudness(torch.tensor(x)[None], sr).item()) / 20)
        x = np.where(abs(x) > 0.6, np.sign(x) * (0.6 + 0.24 * np.tanh((abs(x) - 0.6) / 0.24)), x).astype("float32")
        bord = int(0.03 * sr)
        x[:bord] *= np.linspace(0, 1, bord, dtype="float32")
        x[-bord:] *= np.linspace(1, 0, bord, dtype="float32")
        tout = np.concatenate([np.zeros(int(AVANT * sr), "float32"), x, np.zeros(int(APRES * sr), "float32")])
        sortie = dossier / f"{f['cle']}.wav"
        sortie.parent.mkdir(parents=True, exist_ok=True)
        sf.write(sortie, tout, sr)
        sortie.with_suffix(".json").write_text(json.dumps({"lignes": lignes, "scenes": scenes, "duree": len(tout) / sr}, ensure_ascii=False, indent=1), encoding="utf-8")
        debit = sum(len(p["dit"].split()) for *_, p in phrases) / (total - AVANT)
        print(f"{f['cle']:38} {f['voix']} prise {n} {note:5.1%} ({', '.join(f'{t[0]:.0%}' for t in notes)}) {len(tout) / sr:4.0f}s {debit:.1f} mots/s "
              f"pauses {min(pauses):.2f}-{max(pauses):.2f} | {' ; '.join(ecarts)}", flush=True)


{"prises": prises, "choix": choix}[etape]()
