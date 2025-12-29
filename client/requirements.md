## Packages
framer-motion | Complex animations for the viral/sleek feel
lucide-react | Icons (already in base but ensuring version match)
clsx | Class name utility
tailwind-merge | Class merging utility
react-hook-form | Form handling
@hookform/resolvers | Form validation resolvers
zod | Schema validation

## Notes
Tailwind Config - extend fontFamily:
fontFamily: {
  sans: ["'DM Sans'", "sans-serif"],
  display: ["'Outfit'", "sans-serif"],
  mono: ["'JetBrains Mono'", "monospace"],
}

API Integration:
- Auth endpoints: /api/login, /api/register, /api/logout, /api/user
- Project endpoints: /api/projects (GET/POST), /api/projects/:id (GET)
- Mock data behavior: Projects start as 'pending', frontend might need to poll or handle status changes.

Design System:
- Dark mode default
- Primary color: Viral Purple/Blue gradient
- Secondary: Neon accents for viral scores
