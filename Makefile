.PHONY: dev frontend backend install

dev:
	@make -j2 frontend backend

frontend:
	cd frontend && npm run dev

backend:
	cd backend && source .venv/bin/activate && uvicorn app.main:app --reload --port 8000

install:
	cd frontend && npm install
	cd backend && python -m venv .venv && source .venv/bin/activate && pip install -r requirements.txt
