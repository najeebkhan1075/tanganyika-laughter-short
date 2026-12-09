# Tanganyika Laughter Epidemic - soundtrack cue sheet

All sound is original: synthesized in numpy/scipy by `sfx_gen.py` / `instruments.py`, placed by `sfx.py` / `music.py`, mixed lean (`render_cache.py` + `lean_mix.py` + ffmpeg limiter).
Voice = `voice/voice.wav` (avocado_v2:vdc_3756, speed 135, atempo 1.07), gain only. Music +3 dB standard section targets (ducked -3 dB under speech), SFX events -6 dB under naive level, ambience beds unreduced. No laughter track (respectful).

## Master
- mix.wav: **-14.0 LUFS** integrated, true peak **-1.3 dBFS** (ffmpeg ebur128 verified; ceiling spec -1.2 dBTP), 48 kHz stereo 24-bit, exactly 67.031 s.
- Premaster -20.37 LUFS / TP -1.99; master gain +6.7 dB into ffmpeg alimiter (limit 0.85).
- Voice stem reference -20.45 LUFS before master gain.

## Music cues
| time s | cue |
|---|---|
| 0.00 | hook: theme A1-A2 tutti, 7 whistlers, tuba/after-beats/snare; snare fill 3.0-3.95 under 'nobody had told a joke.' |
| 4.45 | setting: theme A1-A2 light (glock + fife, tuba on 1/3, horns on 2/4, light snare) |
| 8.40 | full band: theme A3-A4 (cymbal) under three pupils, Kashasha |
| 12.45 | action march: spread, villages and doctors (theme repeats) |
| 13.30 | action: snare roll crescendo into the dead stop on the this was not fun |
| 14.25 | DEAD STOP on the this was not fun - music silent, respectful |
| 18.70 | warm return: pad Bb - Eb/Bb - Bb - F7, soft low brass, vibes as attacks continue and school closes |
| 43.00 | analogy: music-box theme A1 over the yawn-classroom analogy |
| 46.75 | mass psychogenic illness: march returns, 6 whistlers, theme A1-A4 |
| 51.69 | DEAD STOP on the held explanation - held breath |
| 53.90 | outbreak fading: warm pad returns, fourteen schools shut |
| 60.85 | callback: calm schoolyard, relaxed swung version, vibes, walking pizzicato bass, brushes |
| 65.15 | final Bb chord on pressure released, rings out to the end |

## SFX cues
| time s | frame | cue | what | kind | naive LU | applied LU | measured rel voice |
|---|---|---|---|---|---|---|---|
| 0.00 | 0 | amb_farm | sea air: breeze, gulls, water (hook-setting) | bed | -29 | -29.0 | -29.0 |
| 20.85 | 626 | amb_blast | quiet held breath bed (this was not fun, respectful) | bed | -18 | -18.0 | -18.0 |
| 22.30 | 669 | amb_farm2 | warm schoolyard air returns (teachers-villages-doctors-analogy-callback) | bed | -30 | -30.0 | -30.0 |
| 1.09 | 33 | bell_knock | rescue bell knocks on the hull (hook) | event | -8 | -14.0 | -14.0 |
| 4.80 | 144 | family_murmur | schoolyard murmur + Lake Victoria birds (no laughter track) | event | -10 | -16.0 | -16.1 |
| 13.54 | 406 | warning_clank | ninety-five affected: classroom desk clatter | event | -7 | -13.0 | -13.0 |
| 25.98 | 780 | release_clank | luckily: school gate opens, footsteps home | event | -10 | -16.0 | -16.0 |
| 35.77 | 1073 | exploded_hit | another school: distant school bell | event | -6 | -12.0 | -12.0 |
| 41.33 | 1240 | house_wreck | doctors: test-tube clink, searching | event | -5 | -11.0 | -11.0 |
| 28.25 | 847 | doors_smash | unluckily: symptoms travel, path footsteps (no voices) | event | -5 | -11.0 | -11.0 |
| 32.53 | 976 | fall_whistle | reopening: gate whoosh + bell | event | -6 | -12.0 | -12.0 |
| 22.30 | 669 | cat_bell | teachers well: gentle school bell | event | -16 | -22.0 | -22.0 |
| 58.75 | 1763 | chickens_gone | calendar pages, outbreak fading | event | -13 | -19.0 | -19.3 |
| 20.85 | 626 | impact_boom | this was not fun: soft thud, then quiet | event | -12 | -18.0 | -18.0 |
| 44.51 | 1335 | squeeze_creak | yawn analogy: classroom chair creak | event | -9 | -15.0 | -15.0 |
| 46.20 | 1386 | hands_strain | volume dial rises: creak + whoosh | event | -10 | -16.0 | -16.0 |
| 58.75 | 1763 | empty_swell | relief swell as outbreak fades | event | -10 | -16.0 | -16.0 |
| 59.50 | 1785 | empty_pop | faded: soft pop of relief | event | -5 | -11.0 | -11.0 |
| 48.63 | 1459 | survived_clank | mass psychogenic illness: quiet ripple clinks | event | -11 | -17.0 | -17.0 |
| 62.58 | 1877 | crater_steps | calm schoolyard steps, callback | event | -16 | -22.0 | -22.0 |
| 63.38 | 1901 | theatre_step | quiet schoolyard step 2/3 in callback | event | -16 | -22.0 | -22.0 |
| 64.17 | 1925 | theatre_step | quiet schoolyard step 3/3 in callback | event | -16 | -22.0 | -22.0 |
| 66.13 | 1984 | final_chime | soft triangle chime on the final chord | event | -12 | -18.0 | -18.0 |
