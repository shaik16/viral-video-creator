# Personas

Locked AI avatar hosts. Each file = one persona ready to reuse across videos.

## Add a new persona

1. Copy `_template.md` to `<name>.md` (lowercase, kebab-case).
2. Fill all sections. Be specific — vague descriptions = drift.
3. Generate 4 reference images (portrait, wardrobe, setting, style-board).
   Save into the consuming project under
   `assets/avatar/references/`. Persona file references them by name.
4. Lock voice description verbatim. Copy into every Veo prompt.
5. Note failure modes you discover (Veo metadata leaks, drift triggers).

## File naming rule

Files prefixed `_` are not personas (template, this README). Skill skips
them when listing available personas.

## Listing for skill

When skill needs to show personas:

```bash
ls personas/ | grep -v '^_' | sed 's/\.md$//'
```
