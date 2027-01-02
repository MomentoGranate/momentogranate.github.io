#!/usr/bin/env bash
# Queda prendida unas horas y junta noticias y resultados. La arranca .github/workflows/noticias.yml.
# GitHub atrasa o saltea muchas corridas programadas: así cada una que arranca cubre varias horas.
# DURA: 5 h 30 en segundos (el máximo de GitHub es 6 h). La espera la decide noticias.mjs: 10 minutos, o 3 mientras se juega la fecha.
# En las vueltas de 3 minutos pide solo los resultados; las noticias y YouTube, cada 10.
DURA=${DURA:-19800}; JUNTADOR=${JUNTADOR:-/tmp/noticias.mjs}; export ESPERA=${ESPERA:-/tmp/espera}; NOTAS=-9999
git config user.name "Momento Granate"
git config user.email "actions@users.noreply.github.com"
# Los partidos en vivo van aparte, en su propia carpeta y su propia rama (ver vivo.mjs). Sin la clave BSD_CLAVE no se prende.
VIVO=${VIVO:-/tmp/vivo}
if [ -n "$BSD_CLAVE" ] && [ -f .github/vivo.mjs ]; then
  cp .github/vivo.mjs "$VIVO.mjs" && cp .github/avisos.mjs "$(dirname "$VIVO")/avisos.mjs" && git worktree add -q --detach "$VIVO" && { DURA=$DURA node "$VIVO.mjs" "$VIVO" & trap "kill $! 2>/dev/null" EXIT; }
fi
unset BSD_CLAVE AVISOS_CLAVE
vuelta() {
  if git fetch -q origin noticias; then git checkout -qf -B noticias origin/noticias || return 1
  elif git ls-remote --exit-code origin refs/heads/noticias >/dev/null; [ $? -eq 2 ]; then git checkout -q --orphan noticias && git rm -rfq . # la rama todavía no existe
  else return 1; fi
  if [ $((SECONDS - NOTAS)) -ge 570 ]; then node "$JUNTADOR" noticias.json || return 1; NOTAS=$SECONDS
  else SOLO=resultados node "$JUNTADOR" noticias.json || return 1; fi
  git add noticias.json
  git diff --cached --quiet && return 0
  git commit -qm "Noticias" && git push -q origin noticias
}
bien=0
while :; do
  if vuelta; then bien=1; echo "$(date -u +%H:%M) listo"; else echo "$(date -u +%H:%M) falló: se reintenta en la próxima vuelta"; fi
  CADA=$(cat "$ESPERA" 2>/dev/null); [[ "$CADA" =~ ^[0-9]+$ ]] || CADA=600
  [ $((SECONDS + CADA)) -ge "$DURA" ] && break
  sleep "$CADA"
done
[ "$bien" = 1 ] # si no anduvo ninguna vuelta, GitHub la marca en rojo
