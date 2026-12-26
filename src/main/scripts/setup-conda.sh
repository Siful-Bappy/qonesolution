#!/usr/bin/env bash
# One-time setup: creates the "venv-qonesolution" conda environment with Node.js
# and installs the npm packages into ./node_modules. Nothing is installed globally.
#
#   bash scripts/setup-conda.sh
#
set -euo pipefail
cd "$(dirname "$0")/.."
ENV_NAME=venv-qonesolution

if ! command -v conda >/dev/null 2>&1; then
  echo "conda was not found. Install Miniconda or Anaconda first." >&2
  exit 1
fi

if conda env list | awk '{print $1}' | grep -qx "$ENV_NAME"; then
  echo "Updating conda env $ENV_NAME"
  conda env update -n "$ENV_NAME" -f environment.yml --prune
else
  echo "Creating conda env $ENV_NAME"
  conda env create -f environment.yml -y
fi

PREFIX="$(conda run -n "$ENV_NAME" bash -c 'echo $CONDA_PREFIX')"

# If nvm (or another Node) is on PATH before conda, make sure this env's Node wins
# while the env is active. Only affects this env; removed again on deactivate.
mkdir -p "$PREFIX/etc/conda/activate.d" "$PREFIX/etc/conda/deactivate.d"
cat > "$PREFIX/etc/conda/activate.d/qone-node-path.sh" <<'HOOK'
export QONE_OLD_PATH="$PATH"
export PATH="$CONDA_PREFIX/bin:$PATH"
HOOK
cat > "$PREFIX/etc/conda/deactivate.d/qone-node-path.sh" <<'HOOK'
if [ -n "${QONE_OLD_PATH:-}" ]; then export PATH="$QONE_OLD_PATH"; unset QONE_OLD_PATH; fi
HOOK

echo "Installing npm packages into ./node_modules"
"$PREFIX/bin/npm" ci

[ -f .env ] || { cp .env.example .env; echo "Created .env from .env.example: change ADMIN_PASSWORD in it."; }

echo
echo "Done. Next time:"
echo "  conda activate $ENV_NAME"
echo "  npm run dev"
