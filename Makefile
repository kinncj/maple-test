# Makefile — Unified build/test contract for all agents
.PHONY: build test test-integration test-e2e test-contract test-all lint security-scan fmt containers-up containers-down seed-test migrate test-features-sync test-features-scaffold sdlc-report sdlc-rotate-logs sdlc-branch-protection sdlc-bootstrap-project-fields help

## Build
build:
	npm --prefix app run build

## Unit tests
test:
	cd app && npx vitest run tests/unit

## Integration tests (requires containers)
test-integration:
	cd app && npx vitest run tests/integration

## E2E tests
test-e2e:
	cd app && npx playwright test --config tests/e2e/playwright.config.ts --reporter=html

## Contract tests (cucumber/gherkin)
test-contract:
	cd app && node_modules/.bin/cucumber-js tests/features/**/*.feature

## Run all tests (gate for Phase 8)
test-all: test test-integration test-e2e test-contract
	@echo "All test suites passed."

## Dev server
dev:
	npm --prefix app run dev

## Linting
lint:
	cd app && npx eslint src --ext .ts,.tsx

## Format code
fmt:
	cd app && npx prettier --write src

## Coverage
coverage:
	cd app && npx vitest run --coverage

## Format code
fmt:
	@echo "Override this target with your project's format command"
	@echo "Examples:"
	@echo "  dotnet format"
	@echo "  npx prettier --write ."
	@echo "  ruff format ."

## Start test containers
containers-up:
	docker compose -f docker-compose.test.yml up -d --wait

## Stop test containers
containers-down:
	docker compose -f docker-compose.test.yml down -v

## Seed test data
seed-test:
	./scripts/seed-test.sh

## Run database migrations
migrate:
	@echo "Override this target with your project's migration command"
	@echo "Examples:"
	@echo "  dotnet ef database update"
	@echo "  mvn flyway:migrate"
	@echo "  npx prisma migrate deploy"
	@echo "  supabase db push"

## Sync Gherkin from docs/stories/ → tests/features/ (idempotent)
test-features-sync:
	@echo "Extracting Gherkin from story files..."
	@python3 -c " \
import os, re, pathlib; \
stories = pathlib.Path('docs/stories').glob('*.md'); \
out = pathlib.Path('tests/features'); out.mkdir(parents=True, exist_ok=True); \
count = 0; \
for s in stories: \
    text = s.read_text(); \
    blocks = re.findall(r'\`\`\`gherkin\n(.*?)\`\`\`', text, re.DOTALL); \
    if not blocks: continue; \
    name = s.stem + '.feature'; \
    (out / name).write_text('\n\n'.join(blocks)); \
    count += 1; \
print(f'Synced {count} feature file(s) to tests/features/') \
"

## Generate step definition stubs for scenarios not yet covered
test-features-scaffold:
	@echo "Step definition scaffolding — run from Claude Code:"
	@echo "  @qa-cucumber scaffold-steps"
	@echo "Or with the cucumber CLI for your stack:"
	@echo "  npx cucumber-js --dry-run --format usage"
	@echo "  behave --dry-run"

# ─── BEGIN MAPLE MANAGED — updated by `maple update`, do not hand-edit ────────

## Print per-story agent invocation counts and estimated costs
## Reads .claude/logs/skills.jsonl
sdlc-report:
	@if [ ! -f .claude/logs/skills.jsonl ]; then \
		echo "No skills log found. Run some agent workflows first."; exit 0; \
	fi
	@echo "=== SDLC Cost Report ==="
	@python3 -c " \
import json, collections; \
lines = [json.loads(l) for l in open('.claude/logs/skills.jsonl') if l.strip()]; \
by_story = collections.defaultdict(list); \
[by_story[l.get('story','unknown')].append(l) for l in lines]; \
print(f'Stories: {len(by_story)}  Total invocations: {len(lines)}'); \
[print(f'  {s}: {len(v)} invocations') for s,v in sorted(by_story.items())] \
"

## Rotate .claude/logs/ — keep last 5 compressed, delete older
sdlc-rotate-logs:
	@bash scripts/sdlc/rotate-logs.sh

## Apply branch protection rules to main (requires gh admin scope)
sdlc-branch-protection:
	@bash scripts/sdlc/branch-protection.sh

## Show available targets
help:
	@echo "Available make targets:"
	@echo "  build                  - Build the project"
	@echo "  test                   - Run unit tests"
	@echo "  test-integration       - Run integration tests (requires containers)"
	@echo "  test-e2e               - Run E2E tests with Playwright"
	@echo "  test-contract          - Run contract/schema tests"
	@echo "  test-all               - Run all test suites (Phase 8 gate)"
	@echo "  test-features-sync     - Extract Gherkin from stories → tests/features/"
	@echo "  test-features-scaffold - Generate step definition stubs for new scenarios"
	@echo "  lint                   - Run linter"
	@echo "  security-scan          - Run security scanning"
	@echo "  fmt                    - Format code"
	@echo "  containers-up          - Start test containers"
	@echo "  containers-down        - Stop and remove test containers"
	@echo "  seed-test              - Seed test data"
	@echo "  migrate                - Run database migrations"
	@echo "  sdlc-report            - Print per-story cost + invocation report"
	@echo "  sdlc-rotate-logs       - Rotate .claude/logs/ (keep last 5 compressed)"
	@echo "  sdlc-branch-protection - Apply branch protection rules to main"

# ─── END MAPLE MANAGED ────────────────────────────────────────────────────────
