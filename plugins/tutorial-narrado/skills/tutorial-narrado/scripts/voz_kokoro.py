"""Narração gratuita e local com Kokoro (kokoro-onnx, licença livre para uso comercial).

Roda no processador, sem internet depois do modelo baixado. Chamado pelo vozes.mjs; não é preciso usar direto.
Uso: python voz_kokoro.py <voz> <idioma> <velocidade> <texto> <saida.mp3> <pasta-dos-modelos>
Vozes em português: pf_dora (feminina), pm_alex e pm_santa (masculinas).
"""
import subprocess
import sys
import tempfile
from pathlib import Path

import soundfile as sf
from kokoro_onnx import Kokoro

IDIOMAS = {"pt": "pt-br", "en": "en-us", "es": "es"}


def main() -> None:
    voz, idioma, velocidade, texto, saida, modelos = sys.argv[1:7]
    modelos = Path(modelos)
    kokoro = Kokoro(str(modelos / "kokoro-v1.0.onnx"), str(modelos / "voices-v1.0.bin"))
    audio, taxa = kokoro.create(texto, voice=voz, speed=float(velocidade), lang=IDIOMAS.get(idioma, idioma))
    with tempfile.TemporaryDirectory() as tmp:
        wav = Path(tmp) / "fala.wav"
        sf.write(wav, audio, taxa)
        # MP3 como o do ElevenLabs, para o resto do processo não saber de onde veio a voz.
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(wav), "-codec:a", "libmp3lame", "-b:a", "128k", saida], check=True)


if __name__ == "__main__":
    main()
