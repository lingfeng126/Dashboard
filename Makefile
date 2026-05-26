.PHONY: dev frontend backend install

PYTHON := $(shell python3 --version > /dev/null 2>&1 && echo "python3" || echo "python")

dev:
	@make -j2 frontend backend

frontend:
	cd frontend && npm run dev

backend:
	cd backend && source .venv/bin/activate && uvicorn app.main:app --reload --port 8000

install:
	cd frontend && npm install
	cd backend && if [ ! -d .venv ]; then \
		if command -v uv > /dev/null 2>&1; then \
			uv venv .venv; \
		else \
			$(PYTHON) -m venv .venv; \
		fi; \
	fi
	cd backend && if command -v uv > /dev/null 2>&1; then \
		uv pip install -r requirements.txt; \
	else \
		source .venv/bin/activate && pip install -r requirements.txt; \
	fi
