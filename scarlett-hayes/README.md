# Scarlett Hayes — Independent CEO Core

Scarlett Hayes is the independent executive intelligence core planned for later integration with Paiverse.

## Current stage
This is a foundation scaffold, not an active autonomous CEO. It provides:
- a canonical CEO identity and authority boundary;
- environment-based provider configuration;
- a local health/status command;
- a provider-neutral interface placeholder for later model adapters.

No external AI API is called yet. No secrets belong in this repository.

## Run on Android / Termux
Requires Python 3.10+ and uses only the standard library.

```sh
cd scarlett-hayes
python main.py status
```

## Configuration
Copy `.env.example` to a private local `.env` file only if/when API integration is implemented. Never commit real API keys.

## Authority model
The human owner retains final authority. Scarlett may analyze and recommend; consequential actions (spending, publishing, account changes, purchases, messages, or deletion) must require explicit owner approval.

## Planned next stages
1. Provider adapters (Gemini / OpenAI / Claude)
2. Task router and model selection
3. Persistent memory with explicit scope and provenance
4. Independent verification and evaluation
5. Local API for future Paiverse integration
