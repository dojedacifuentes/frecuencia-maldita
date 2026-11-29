#!/bin/sh
# Procesa las voces brutas de HeyGen (fuentes/voces/brutos/<id>.mp3) a public/audio/voces/<id>.mp3:
# recorta silencios de los bordes, normaliza suave y aplica el tratamiento de cada fuente (radio, teléfono…).
# Uso: sh herramientas/voces.sh   (necesita ffmpeg)
set -e
cd "$(dirname "$0")/.."
SAL=public/audio/voces; mkdir -p "$SAL"
RECORTE="silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse"
for f in fuentes/voces/brutos/*.mp3; do
  id=$(basename "$f" .mp3)
  case "$id" in
    p*|q*) FX="apad=pad_dur=0.4,highpass=f=90,lowpass=f=3900,chorus=0.7:0.85:38|55:0.3|0.22:0.25|0.32:1.6|2.1,aecho=0.8:0.6:45|78|120|175|240:0.34|0.26|0.19|0.13|0.08,acompressor=threshold=-22dB:ratio=2.5,loudnorm=I=-18:TP=-2:LRA=9" ;;   # pensamiento: nuboso, dentro de la cabeza (sin agudos, doble tenue y cola corta)
    d*) FX="highpass=f=320,lowpass=f=3200,acrusher=bits=10:mix=0.25,aecho=0.7:0.5:55:0.22,loudnorm=I=-19:TP=-2" ;;    # 94.3: radio vieja, él mismo
    r*) FX="highpass=f=180,lowpass=f=6500,aecho=0.8:0.6:9|17:0.35|0.2,acompressor=threshold=-24dB:ratio=6,loudnorm=I=-18:TP=-2" ;; # 13.9: clínica, metálica
    n*) FX="highpass=f=250,lowpass=f=4200,acompressor=threshold=-22dB:ratio=4,loudnorm=I=-18:TP=-2" ;;              # 101.7: AM local
    s*) FX="highpass=f=240,lowpass=f=4600,aecho=0.7:0.6:70|140:0.3|0.15,loudnorm=I=-18:TP=-2" ;;                    # su voz en la radio (71.3, anticipos, 31.7)
    v*) FX="highpass=f=110,lowpass=f=6500,aecho=0.6:0.5:35|80:0.25|0.12,loudnorm=I=-19:TP=-2" ;;                    # viejas: cerca, en una pieza
    t*) FX="highpass=f=380,lowpass=f=2900,acrusher=bits=12:mix=0.15,loudnorm=I=-19:TP=-2" ;;                        # teléfono
  esac
  ffmpeg -v error -y -i "$f" -af "$RECORTE,$FX,apad=pad_dur=0.15" -ac 1 -ar 32000 -b:a 48k "$SAL/$id.mp3"
done
du -sh "$SAL"
