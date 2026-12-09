# Tanganyika Laughter Epidemic picture/sound timeline. DUR is measured voice.wav.
import json, os, wave
FPS=30
_HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.dirname(_HERE)
VOICE=os.path.join(ROOT,"voice","voice.wav")
def _voice_dur():
    with wave.open(VOICE,"rb") as w: return w.getnframes()/w.getframerate()
DUR=_voice_dur(); TOTAL=int(round(DUR*FPS)); fr=lambda f:f/FPS
WORDS=json.load(open(os.path.join(ROOT,"voice","words.json"),encoding="utf-8"))
def word_start(word,occurrence=0):
    return float([w for w in WORDS if w["word"]==word][occurrence]["start"])
def word_end(word,occurrence=0):
    return float([w for w in WORDS if w["word"]==word][occurrence]["end"])
SENT={0:0.0,1:4.8,2:10.868,3:13.262,4:16.396,5:20.852,6:22.295,7:25.984,8:28.246,9:30.481,10:32.532,11:35.772,12:38.562,13:41.326,14:44.513,15:48.626,16:54.694,17:58.753,18:62.575}
HOOK_END=SENT[1]; SETTING_END=SENT[2]; HOOP=SENT[2]; SLIP=13.543
BURST=SENT[7]; BURST_SENT=SENT[8]; BLAST=SENT[11]; WALL=SENT[13]
GALLONS=SENT[8]; WAVE=SENT[10]; TEA=SENT[6]; WAKE=SENT[17]; SNAP=SENT[5]
DIED2=SENT[18]; LUCKILY=SENT[7]; UNLUCKY=SENT[8]; VAT=SENT[14]; HOOPS=SENT[14]
STRAIN=46.2; BALLOON=SENT[17]; POP=59.5; AFTER=SENT[15]; CENTURY=SENT[18]
THEATRE=SENT[18]; STILL=SENT[18]; END=DUR
QUAKE=SENT[5]  # "This was not fun." music dead stop
DROPOUT_START=QUAKE; RETURN=SENT[6]; CRASH=SNAP; BOWL_ANALOGY=SENT[14]; LAKE=SENT[17]
SECTIONS=[("hook",0.0,HOOK_END),("setting",HOOK_END,SETTING_END),("action",SETTING_END,QUAKE),("dropout",QUAKE,RETURN),("return",RETURN,BOWL_ANALOGY),("bowl",BOWL_ANALOGY,AFTER),("consequence",AFTER,LAKE),("callback",LAKE,DUR)]
def words(path): return json.load(open(path,encoding="utf-8"))
