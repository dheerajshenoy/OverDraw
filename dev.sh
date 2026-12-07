#!/bin/bash
# Usage:
#   ./dev.sh            build, hot reload, then tail logs
#   ./dev.sh install    build and push the .snplg for a manual install
#   ./dev.sh logs       tail logs only
# With several devices attached, set ANDROID_SERIAL.
set -euo pipefail
cd "$(dirname "$0")"

MYSTYLE=/storage/emulated/0/MyStyle

logs() {
    adb logcat -T 1 -s ReactNativeJS:V PluginApp:V PluginManager:V PluginInstallManager:V
}

build() {
    adb get-state >/dev/null || { echo "No device. Check 'adb devices'." >&2; exit 1; }
    # Drop old output so a failed build can't deploy a stale bundle.
    rm -rf build/generated build/outputs
    ./buildPlugin.sh
}

case "${1:-reload}" in
    reload)
        build
        bundle=$(ls build/generated/*.bundle | head -1)
        dest="$MYSTYLE/$(basename "$bundle")"
        id=$(node -p "require('./PluginConfig.json').pluginID")
        adb push "$bundle" "$dest"
        adb shell am broadcast \
            -n com.ratta.supernote.pluginhost/.receiver.PluginReceiver \
            -a com.ratta.supernote.plugin.action.DEBUG -f 0x01000000 \
            --es bundle_path "$dest" --es plugin_id "$id"
        logs
        ;;
    install)
        build
        adb push build/outputs/*.snplg "$MYSTYLE/"
        echo "On the device: Settings > Apps > Plugins > Add Plugin"
        ;;
    logs) logs ;;
    *) echo "Usage: $0 [reload|install|logs]" >&2; exit 1 ;;
esac
