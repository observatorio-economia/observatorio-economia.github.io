#!/bin/sh
# Puja a GitHub Pages els canvis d'esta carpeta. No reconstruïx res des del vault.
cd "$(dirname "$0")" || exit 1
git add -A
git diff --cached --quiet || git commit -q -m "${1:-Actualització de la web}"
git pull --rebase -q || { echo "✗ No s'ha pogut portar el que hi ha a GitHub: revisa-ho amb git status"; exit 1; }
git push -q && echo "✓ Publicat en https://observatorio-economia.github.io/ (tarda un minut a veure's)"
