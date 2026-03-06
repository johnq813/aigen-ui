export PIPENV_VENV_IN_PROJECT := 1

PHONY: setup
setup:
	#pipenv install --dev
	uv install --dev

PHONY: clean
clean:
	rm -rf .venv
	rm -rf dist
	rm -rf build
	rm -rf *.egg-info

info:
	#pipenv run python src/main.py
	uv run python src/aigen/main.py

start:
	npm run dev

test:
	uv run pytest tests

test-watch:
	uv run ptw tests -- \
		-s --lf
