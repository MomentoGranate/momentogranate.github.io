#!/usr/bin/env bash
# Queda prendida unas horas y junta las noticias cada media hora. La arranca .github/workflows/noticias.yml.
# GitHub atrasa o saltea muchas corridas programadas: así cada una que arranca cubre varias horas.
# Tiempos en segundos: DURA (5 h 30, el máximo de GitHub es 6 h) y CADA (30 min).
DURA=${DURA:-19800}; CADA=${CADA:-1800}; JUNTADOR=${JUNTADOR:-/tmp/noticias.mjs}
git config user.name "Momento Granate"
git config user.email "actions@users.noreply.github.com"
vuelta() {
  if git fetch -q origin noticias; then git checkout -qf -B noticias origin/noticias || return 1
  elif git ls-remote --exit-code origin refs/heads/noticias >/dev/null; [ $? -eq 2 ]; then git checkout -q --orphan noticias && git rm -rfq . # la rama todavía no existe
  else return 1; fi
  node "$JUNTADOR" noticias.json || return 1
  git add noticias.json
  git diff --cached --quiet && return 0
  git commit -qm "Noticias" && git push -q origin noticias
}
bien=0
while :; do
  if vuelta; then bien=1; echo "$(date -u +%H:%M) listo"; else echo "$(date -u +%H:%M) falló: se reintenta en la próxima vuelta"; fi
  [ $((SECONDS + CADA)) -ge "$DURA" ] && break
  sleep "$CADA"
done
[ "$bien" = 1 ] # si no anduvo ninguna vuelta, GitHub la marca en rojo
