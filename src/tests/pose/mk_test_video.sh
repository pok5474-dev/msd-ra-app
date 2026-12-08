# 시험 영상: 자세가 바뀌는 장면 이어 붙이기 (1280x720, 25fps, H.264)
# 0-4 서 있음(hc_19) | 4-8 숙임(hc_01) | 8-11 서 있음 | 11-15 머리 위(hc_06) | 15-18 손만(hc_12, 사람 없음) | 18-21 앉음(hc_11) | 21-24 숙임(hc_03)
set -e
seg(){ ffmpeg -loglevel error -y -loop 1 -t $2 -i ../img/$1.jpg -vf "scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2,format=yuv420p,fps=25" -c:v libx264 -preset veryfast -crf 26 s_$3.mp4; }
seg hc_19 4 1; seg hc_01 4 2; seg hc_19 3 3; seg hc_06 4 4; seg hc_12 3 5; seg hc_11 3 6; seg hc_03 3 7
printf "file 's_%s.mp4'\n" 1 2 3 4 5 6 7 > list.txt
ffmpeg -loglevel error -y -f concat -safe 0 -i list.txt -c copy work_test.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 work_test.mp4; ls -la work_test.mp4 | awk '{print $5}'
