cd /tmp/w2
N=8; for i in $(seq 0 $((N-1))); do python3 render.py $((i*225)) $(((i+1)*225)) > /tmp/w2/r$i.log 2>&1 & done; wait
ls /mnt/scratchpad/frames2d/*.jpg | wc -l
ffmpeg -y -v error -framerate 30 -i /mnt/scratchpad/frames2d/f%05d.jpg -i /tmp/repo/projects/police-reference/audio/reference_1min.m4a -vf "fade=t=in:st=0:d=0.4,format=yuv420p" -c:v libx264 -preset slow -crf 20 -c:a aac -b:a 192k -shortest -movflags +faststart /mnt/scratchpad/onno_alap_1min_diorama_2d_cutouts.mp4
ffprobe -v error -show_entries format=duration,size -of default=nw=1 /mnt/scratchpad/onno_alap_1min_diorama_2d_cutouts.mp4
