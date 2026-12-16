#!/bin/bash
# Serve the site on localhost; nginx proxies relativity.trencseni.com to this port.
#   screen -dmS relativity ~/writing/papers/quantum-gravity/webapp/serve.sh
cd "$(dirname "$0")" && exec python3 -m http.server 8110 --bind 127.0.0.1 --directory site
