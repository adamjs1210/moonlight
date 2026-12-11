# Moonlight

A self-hosted, Dockerized family dashboard inspired by the Skylight Calendar, integrated with Home Assistant.

## Planned Features
- **Responsive Dashboard:** Phone, iPad, desktop browser, and wall tablet (portrait & landscape)
- **Google Calendar:** Larger Today view + consolidated event-based Rest of the Week view
- **Weather:** Current conditions and forecast
- **Lists & Chores:** Grocery & household to-do lists, daily family checklists, and future star rewards
- **Digital Photo Frame:** Ambient screensaver from a local photos folder (with future Immich support)
- **Holiday & Kid Magic:** Seasonal themes (starting with Christmas) and a Digital Elf on the Shelf
- **Future Phases:** Multi-vendor cameras (`go2rtc` for UniFi, Nest, Nanit) and local 2-way wake-word voice timers

## Quick Start (Coming in Phase 1)
1. Copy `.env.example` to `.env` and fill in your Home Assistant URL/token.
2. Place family photos in `./photos/`.
3. Run `docker compose up -d --build`.
