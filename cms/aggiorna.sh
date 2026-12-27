#!/bin/bash
# Mette online il pannello aggiornato. I contenuti non vengono toccati.
cd "$(dirname "$0")" || exit 1
export PATH=/usr/local/bin:$PATH
set -a; . ./.env; set +a
npx sanity deploy && echo && echo "Pannello aggiornato. Ricaricalo nel browser."
