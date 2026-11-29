#!/usr/bin/env bash
# ReAlimenta • Concepção, arquitetura, desenvolvimento tecnológico assistido por IA e orientação acadêmica: Profa. Me. Mônica de Souza Oliveira do Nascimento • 2026
# Titularidade patrimonial a confirmar; ver AUTHORS.md e COPYRIGHT.md.
set -Eeuo pipefail
cd "$(dirname "$0")"
export PATH="$HOME/.local/bin:$PATH"
if [[ "${1:-}" == '--sem-ia' ]]; then export REALIMENTA_LOCAL_AI=0; fi
compatible_node(){ command -v node >/dev/null && node -e 'const [a,b]=process.versions.node.split(".").map(Number);process.exit(a===22&&b>=12?0:1)'; }
if ! compatible_node; then
  echo 'Preparando automaticamente Node.js 22 para o Codespaces...'
  for candidate in "${NVM_DIR:-$HOME/.nvm}/nvm.sh" /usr/local/share/nvm/nvm.sh /opt/nvm/nvm.sh; do
    if [[ -s "$candidate" ]]; then
      set +u
      source "$candidate"
      set -u
      break
    fi
  done
  if ! command -v nvm >/dev/null; then
    export NVM_DIR="$HOME/.nvm"
    mkdir -p "$NVM_DIR"
    installer=$(mktemp)
    curl -fsSL --connect-timeout 15 --max-time 90 https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh -o "$installer"
    PROFILE=/dev/null bash "$installer"
    rm -f "$installer"
    set +u
    source "$NVM_DIR/nvm.sh"
    set -u
  fi
  set +u
  nvm install 22
  nvm use 22
  set -u
fi
if ! compatible_node; then echo 'Não foi possível preparar Node.js 22. Verifique a conexão do Codespace.'; exit 1; fi
printf 'Node.js %s | npm %s\n' "$(node -v)" "$(npm -v)"
printf '\n[1/4] Preparando leitura de documentos...\n'
if ! command -v pdftotext >/dev/null || ! command -v python3 >/dev/null; then
  if ! sudo -n apt-get update || ! sudo -n apt-get install -y poppler-utils python3; then
    echo 'AVISO: PDF/XLSX podem ficar indisponíveis; TXT e CSV continuam disponíveis.'
  fi
fi
printf '\n[2/4] Preparando dependências do programa...\n'
lockhash=$( { sha256sum package-lock.json; node -v; npm -v; } | sha256sum | cut -d' ' -f1)
if [[ ! -x node_modules/.bin/vite || ! -f node_modules/.realimenta-lock || "$(cat node_modules/.realimenta-lock 2>/dev/null)" != "$lockhash" ]] || ! node -e 'require("sqlite3");require("express")' >/dev/null 2>&1; then
  npm ci --no-audit --no-fund
  printf '%s' "$lockhash" > node_modules/.realimenta-lock
fi
printf '\n[3/4] Preparando IA local...\n'
mkdir -p .realimenta-runtime
ollama_pid=''
cleanup(){ if [[ -n "$ollama_pid" ]]; then kill "$ollama_pid" 2>/dev/null || true; fi; }
trap cleanup EXIT
export OLLAMA_HOST=127.0.0.1:11434
prepare_ai(){
  if ! command -v ollama >/dev/null; then
    echo 'Instalando Ollama no Codespace (primeiro uso).'
    local installer
    installer=$(mktemp) || return 1
    if ! curl -fL --connect-timeout 15 --max-time 90 https://ollama.com/install.sh -o "$installer" || ! timeout 600 bash "$installer"; then rm -f "$installer"; return 1; fi
    rm -f "$installer"
  fi
  if ! curl -fsS --max-time 3 http://127.0.0.1:11434/api/tags >/dev/null 2>&1; then
    ollama serve > .realimenta-runtime/ollama.log 2>&1 & ollama_pid=$!
    local ready=0
    for i in {1..30}; do
      if curl -fsS --max-time 2 http://127.0.0.1:11434/api/tags >/dev/null 2>&1; then ready=1; break; fi
      sleep 1
    done
    [[ "$ready" == 1 ]] || return 1
  fi
  if ! ollama show qwen2.5:0.5b >/dev/null 2>&1; then
    echo 'Baixando o modelo gratuito Qwen (primeiro uso).'
    timeout 600 ollama pull qwen2.5:0.5b || return 1
  fi
  ollama show qwen2.5:0.5b >/dev/null 2>&1 || return 1
}
if [[ "${REALIMENTA_LOCAL_AI:-1}" == 1 ]] && prepare_ai; then
  export REALIMENTA_LOCAL_AI=1
  echo 'IA local configurada. A geração será testada durante uma consulta.'
else
  export REALIMENTA_LOCAL_AI=0
  echo 'Modo busca documental: IA desativada ou indisponível. Votação e cálculos continuam.'
fi
printf '\n[4/4] Abrindo ReAlimenta na porta privada 5173...\n'
echo 'Use a aba PORTAS do Codespaces e abra 5173 no navegador.'
npm start
