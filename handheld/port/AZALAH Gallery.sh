#!/bin/bash
# AZALAH: The Gallery (handheld edition) by Ahmed Salah
# Launches from the Ports menu on ArkOS and other PortMaster systems.

XDG_DATA_HOME=${XDG_DATA_HOME:-$HOME/.local/share}
if [ -d "/opt/system/Tools/PortMaster/" ]; then
  controlfolder="/opt/system/Tools/PortMaster"
elif [ -d "/opt/tools/PortMaster/" ]; then
  controlfolder="/opt/tools/PortMaster"
elif [ -d "$XDG_DATA_HOME/PortMaster/" ]; then
  controlfolder="$XDG_DATA_HOME/PortMaster"
else
  controlfolder="/roms/ports/PortMaster"
fi
if [ -f "$controlfolder/control.txt" ]; then
  source "$controlfolder/control.txt"
  [ -f "${controlfolder}/mod_${CFW_NAME}.txt" ] && source "${controlfolder}/mod_${CFW_NAME}.txt"
  get_controls
fi

# find the game folder next to this script (works on /roms and /roms2)
SCRIPTDIR="$(cd "$(dirname "$0")" && pwd)"
GAMEDIR="$SCRIPTDIR/azalah"
[ -d "$GAMEDIR" ] || GAMEDIR="/$directory/ports/azalah"
cd "$GAMEDIR" || exit 1

LOG="$GAMEDIR/log.txt"
[ -f "$LOG" ] && [ "$(stat -c %s "$LOG" 2>/dev/null || echo 0)" -gt 2000000 ] && mv -f "$LOG" "$LOG.old"
echo "=== $(date) start ===" >> "$LOG"
uname -a >> "$LOG" 2>&1
ldd --version 2>&1 | head -1 >> "$LOG"

chmod +x "$GAMEDIR/node" 2>/dev/null
export HOME="$GAMEDIR/home"
mkdir -p "$HOME"
export LD_LIBRARY_PATH="$GAMEDIR/runtime/node_modules/@kmamal/sdl/dist:$LD_LIBRARY_PATH"
[ -n "$sdl_controllerconfig" ] && export SDL_GAMECONTROLLERCONFIG="$sdl_controllerconfig"
export SDL_AUDIODRIVER="${SDL_AUDIODRIVER:-alsa}"
export NODE_OPTIONS="--experimental-vm-modules --no-warnings --max-old-space-size=320"

# keep the screen and controls to this game while it runs
[ -n "$ESUDO" ] && $ESUDO chmod 666 /dev/tty1 2>/dev/null
printf "\033c" > /dev/tty1 2>/dev/null

SAVE="$HOME/.jsgamelauncher/game/data.json"
tries=0
while true; do
  start=$(date +%s)
  "$GAMEDIR/node" "$GAMEDIR/run.mjs" >> "$LOG" 2>&1
  code=$?
  echo "=== exit $code after $(( $(date +%s) - start ))s ===" >> "$LOG"
  # the game writes hh-next before closing: "title" restarts at the title screen, anything else quits
  if grep -q '"hh-next": *"title"' "$SAVE" 2>/dev/null; then
    tries=0
    continue
  fi
  if [ $code -ne 0 ] && [ $(( $(date +%s) - start )) -lt 5 ]; then
    tries=$((tries + 1))
    [ $tries -lt 2 ] && continue
  fi
  break
done

printf "\033c" > /dev/tty1 2>/dev/null
type pm_finish >/dev/null 2>&1 && pm_finish
exit 0
