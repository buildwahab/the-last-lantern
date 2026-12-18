"""Check every presentation timestamp, decode both media streams and test download references."""
from pathlib import Path
from zipfile import ZipFile
import sys, subprocess, re, json
root=Path(sys.argv[1] if len(sys.argv)>1 else 'dist')
def run(*cmd):
    return subprocess.run(cmd,check=True,text=True,capture_output=True)
for file,seconds,cap in [('Winter-Light-Story.mp4',78,'story.vtt'),('Winter-Light-Showcase.mp4',30,'showcase.vtt')]:
    path=root/file
    assert 0 < path.stat().st_size < 25*1024*1024
    meta=json.loads(run('ffprobe','-loglevel','error','-show_format','-show_streams','-of','json',path).stdout)
    v,a=meta['streams']
    assert (v['codec_name'],v['width'],v['height'],v['pix_fmt'])==('h264',1920,1080,'yuv420p')
    assert int(v['nb_frames'])==60*seconds and v['avg_frame_rate']=='60/1'
    assert (a['codec_name'],a['channels'],a['sample_rate'])==('aac',2,'48000')
    assert all(abs(float(track['duration'])-seconds)<.0001 for track in [meta['format'],v,a])
    pts=run('ffprobe','-loglevel','error','-select_streams','v:0','-show_entries','packet=pts_time','-of','csv=p=0',path).stdout
    times=sorted(float(n) for n in pts.splitlines())
    assert len(times)==seconds*60 and all(abs(t-i/60)<.000001 for i,t in enumerate(times))
    blob=path.read_bytes()
    assert blob.index(b'moov')<blob.index(b'mdat')
    assert (root/cap).read_text().startswith('WEBVTT')
    dec=run('ffmpeg','-v','info','-xerror','-nostdin','-threads','3','-i',path,'-af','volumedetect','-f','null','-')
    peak=float(re.search(r'max_volume: (-?[\d.]+) dB',dec.stderr).group(1))
    mean=float(re.search(r'mean_volume: (-?[\d.]+) dB',dec.stderr).group(1))
    assert -31<mean<-9
    print(file,seconds,'seconds',len(times),'frames. Decoded audio peak',peak,'mean',mean,'dB',flush=True)
html=(root/'cinema/index.html').read_text()
for path in re.findall('(?:href|src)="(/[^"]+)"',html)+re.findall(r'url\((/assets/[^)]+)\)',html):
    assert (root/path[1:]).is_file(),path
with ZipFile(root/'Winter-Light-Source.zip') as src:
    assert not src.testzip()
    names=set(src.namelist())
    assert {'film/dialogue/line23.wav','package-lock.json','src/main.js','README.md','public/story.mp3','film/score.py','src/world.js'}<=names
    assert not any(p.startswith(('node_modules/','scratch/','.git/','dist/','exports/')) for p in names)
print('All download links and archive entries verified.')
