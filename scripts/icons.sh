#!/usr/bin/env bash
# Renders the PNG icons of the web app manifest from the SVG sources (needs rsvg-convert).
# public/favicon.svg has rounded corners ("any" icons); public/icons/icon-square.svg is
# full bleed, for the maskable and Apple icons that the system crops itself. The ring
# stays inside the 80 % safe zone of maskable icons.
set -euo pipefail
cd "$(dirname "$0")/../public"
rsvg-convert -w 192 -h 192 favicon.svg -o icons/icon-192.png
rsvg-convert -w 512 -h 512 favicon.svg -o icons/icon-512.png
rsvg-convert -w 512 -h 512 icons/icon-square.svg -o icons/maskable-512.png
rsvg-convert -w 180 -h 180 icons/icon-square.svg -o icons/apple-touch-icon.png
