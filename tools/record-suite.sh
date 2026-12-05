#!/usr/bin/env bash
# Records the parity scenarios: every fighter on each side, every map, practice against the sandbag and the menus,
# each fight ending in fuzzed play. Run from the project root.
set -e
D="npx tsx tools/drive.ts"
INTRO="wait/60 click:Button1/30"

# Versus: Play, Battle, pick fighters with the arrows, Ready, pick a map, Ready.
$D "$INTRO click:Button1/30 click:Red_Right/15 click:Blue_Right/15 click:Button2/30 click:Red_Right/15 click:Button2/90 wait/60 fuzz/2400" versus
$D "$INTRO click:Button1/30 click:Button2/30 click:Button2/90 wait/60 fuzz/2400 space/60" v-shadow-shadow-m0 3
$D "$INTRO click:Button1/30 click:Red_Right/10 click:Red_Right/10 click:Blue_Right/10 click:Blue_Right/10 click:Blue_Right/10 click:Button2/30 click:Red_Right/10 click:Red_Right/10 click:Button2/90 wait/60 fuzz/2400" v-knight-xavier-m2 11
$D "$INTRO click:Button1/30 click:Red_Left/10 click:Blue_Right/10 click:Blue_Right/10 click:Button2/30 click:Red_Left/10 click:Button2/90 wait/60 fuzz/2400" v-snowman-knight-m3 19
$D "$INTRO click:Button1/30 click:Red_Right/10 click:Red_Right/10 click:Red_Right/10 click:Blue_Left/10 click:Button2/30 click:Button2/90 wait/60 fuzz/2400" v-xavier-snowman-m0 23
$D "$INTRO click:Button1/30 click:Red_Right/10 click:Red_Right/10 click:Blue_Left/10 click:Blue_Left/10 click:Button2/30 click:Red_Left/10 click:Red_Left/10 click:Button2/90 wait/60 fuzz/2400" v-knight-xavier-m2b 29
$D "$INTRO click:Button1/30 click:Red_Right/10 click:Blue_Right/10 click:Blue_Right/10 click:Blue_Right/10 click:Blue_Right/10 click:Button2/30 click:Red_Right/10 click:Red_Right/10 click:Red_Right/10 click:Button2/90 wait/60 fuzz/2400" v-lizard-snowman-m3 31

# Practice: Play, Practice, pick a fighter, Ready. The sandbag is Player 2.
$D "$INTRO click:Button2/30 click:Button2/90 wait/60 fuzz/2400" practice-shadow 37
$D "$INTRO click:Button2/30 click:Red_Right/10 click:Red_Right/10 click:Red_Right/10 click:Button2/90 wait/60 fuzz/2400" practice-xavier 41
$D "$INTRO click:Button2/30 click:Red_Left/10 click:Button2/90 wait/60 fuzz/2400" practice-snowman 43

# Menus: settings, controls, credits and the info and sound buttons, then a fight.
$D "wait/60 click:Button2/30 click:Button1/40 click:Button3/30 click:Button2/40 click:Button3/30 click:Button3/30 click:Button3/40 click:Button3/30 click:InfoButton/60 wait/30 click:SoundButton/40 click:SoundButton/40 click:Button1/30 click:Button1/30 click:Button3/30 click:Button3/30 click:Button1/30 click:Button1/30 click:Button2/30 click:Button2/90 wait/60 fuzz/1200" menus 47
