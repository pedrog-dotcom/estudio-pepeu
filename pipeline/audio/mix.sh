#!/bin/bash
# uso: mix.sh entrada.mp4 musica.wav saida.mp4
IN="$1"; MUS="$2"; OUT="$3"
ffmpeg -v error -y -i "$IN" -i "$MUS" -filter_complex "
[0:a]asplit=2[voz][key];
[1:a]atrim=0:$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$IN"),volume=0.12,volume='if(between(t,259.3,260.05)+between(t,307.4,308.3),0,1)':eval=frame[mu];
[mu][key]sidechaincompress=threshold=0.02:ratio=8:attack=15:release=350:makeup=1[duck];
[voz][duck]amix=inputs=2:duration=first:normalize=0[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k "$OUT"
