from datetime import date, datetime
import os
from pathlib import Path
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

ELF_ASSETS_DIR = Path(__file__).resolve().parent / "assets"
ELF_NAME = os.getenv("ELF_NAME", "Jingle")

ELF_SCHEDULE: dict[str, tuple[str, str, str, str]] = {
    "12-11": (
        "12-11.jpg",
        "Riding a London double-decker bus!",
        "What do snowmen eat for breakfast?",
        "Snowflakes (Frosted Flakes)!",
    ),
    "12-12": (
        "12-12.jpg",
        "Decorating the Christmas tree!",
        "What kind of tree fits in your hand?",
        "A palm tree!",
    ),
    "12-13": (
        "12-13.jpg",
        "Skiing down a snowy mountain slope!",
        "What falls at the North Pole and never gets hurt?",
        "Snow!",
    ),
    "12-14": (
        "12-14.jpg",
        "Fishing for Goldfish crackers in the kitchen!",
        "What do elves learn in school?",
        "The elf-abet!",
    ),
    "12-15": (
        "12-15.jpg",
        "Visiting Big Ben in a cozy winter scarf!",
        "What do you call a snowman in the summer?",
        "A puddle!",
    ),
    "12-16": (
        "12-16.jpg",
        "Feeding carrots to Santa's reindeer!",
        "What does Rudolph like to eat on his birthday?",
        "Ice cream and carrot cake!",
    ),
    "12-17": (
        "12-17.jpg",
        "Ice skating on a frozen winter pond!",
        "What do penguins wear on their heads?",
        "Ice caps!",
    ),
    "12-18": (
        "12-18.jpg",
        "Sipping maple syrup with a crazy straw!",
        "Why did the gingerbread man go to the doctor?",
        "He was feeling crummy!",
    ),
    "12-19": (
        "12-19.jpg",
        "Riding the London Eye with hot cocoa!",
        "What is a snowman's favorite snack?",
        "Icebergers!",
    ),
    "12-20": (
        "12-20.jpg",
        "Building a giant snowman in the yard!",
        "How does a snowman get around?",
        "He rides an icicle!",
    ),
    "12-21": (
        "12-21.jpg",
        "Having a snowball fight with toy penguins!",
        "Why can't penguins fly?",
        "Because they are too busy sliding on their bellies!",
    ),
    "12-22": (
        "12-22.jpg",
        "Sledding down a snowy hill!",
        "What do you get when you cross a snowman and a dog?",
        "Frostbite!",
    ),
    "12-23": (
        "12-23.jpg",
        "Wrapping presents in Santa's workshop!",
        "What kind of music do elves love to dance to?",
        "Wrap music!",
    ),
    "12-24": (
        "12-24.jpg",
        "Helping load Santa's sleigh for tonight!",
        "Why does Santa go down the chimney?",
        "Because it soots him!",
    ),
    "12-25": (
        "12-25.jpg",
        "Merry Christmas! Celebrating under the tree!",
        "What does Santa say when he drops his toys?",
        "Oh, oh, oh!",
    ),
    "12-26": (
        "12-26.jpg",
        "Lounging in a tiny hammock with fuzzy socks.",
        "What do you call an elf who sings?",
        "A wrapper!",
    ),
    "12-27": (
        "12-27.jpg",
        "Soaking in a cozy bubble bath with a rubber duck.",
        "Where do polar bears keep their money?",
        "In a snowbank!",
    ),
    "12-28": (
        "12-28.jpg",
        "Napping on a stack of fluffy winter blankets.",
        "What kind of blanket never gets cold?",
        "A snow blanket? No—a cozy electric one!",
    ),
    "12-29": (
        "12-29.jpg",
        "Watching holiday movies with a bowl of popcorn.",
        "What is a reindeer's favorite game?",
        "Stable tennis!",
    ),
    "12-30": (
        "12-30.jpg",
        "Doing a jigsaw puzzle by a warm fireplace.",
        "What do gingerbread men put on their beds?",
        "Cookie sheets!",
    ),
    "12-31": (
        "12-31.jpg",
        "Ready for New Year's Eve with confetti!",
        "What does a clock do when it's hungry?",
        "It goes back four seconds!",
    ),
    "01-01": (
        "01-01.jpg",
        "Happy New Year! Cozy morning with hot cocoa.",
        "What do you wear to a marshmallow party?",
        "Your s'mores pajamas!",
    ),
    "01-02": (
        "01-02.jpg",
        "Packing a tiny suitcase to head back North!",
        "What did the snowman say to the other snowman?",
        "Do you smell carrots?",
    ),
    "01-03": (
        "01-03.jpg",
        "See you next year!",
        "Why is Santa so good at karate?",
        "Because he has a black belt!",
    ),
}


def is_elf_enabled() -> bool:
    """Return whether the Elf on the Shelf plugin is enabled via ELF_ENABLED."""
    return os.getenv("ELF_ENABLED", "true").strip().lower() in {"1", "true", "yes", "on"}


def _resolve_timezone(timezone_name: str) -> ZoneInfo:
    try:
        return ZoneInfo(timezone_name)
    except ZoneInfoNotFoundError:
        return ZoneInfo("UTC")


def _days_until_christmas(today: date) -> int:
    target = date(today.year, 12, 25)
    if today > target:
        target = date(today.year + 1, 12, 25)
    return (target - today).days


SCHEDULE_KEYS = list(ELF_SCHEDULE.keys())


def _date_for_schedule_key(key: str, reference_today: date) -> date:
    """Resolve an MM-DD schedule key into a concrete date relative to the current holiday season."""
    month, day = (int(part) for part in key.split("-"))
    if reference_today.month == 12:
        year = reference_today.year if month == 12 else reference_today.year + 1
    elif reference_today.month == 1 and reference_today.day <= 3:
        year = reference_today.year - 1 if month == 12 else reference_today.year
    else:
        # Outside the Dec 1 - Jan 3 window, treat the most recent season as past
        year = reference_today.year - 1 if month == 12 else reference_today.year
    return date(year, month, day)


def _format_date_label(d: date) -> str:
    return d.strftime("%b %-d")


def is_elf_image_unlocked(filename: str, timezone_name: str = "Europe/London") -> bool:
    """Return True if the image file is for today or an earlier date in the season."""
    tz = _resolve_timezone(timezone_name)
    today = datetime.now(tz).date()
    for key, (scheduled_file, _, _, _) in ELF_SCHEDULE.items():
        if scheduled_file == filename:
            return _date_for_schedule_key(key, today) <= today
    return False


def get_elf_data(timezone_name: str = "Europe/London", override_key: str | None = None) -> dict:
    """Return today's Elf on the Shelf status, Christmas countdown, joke, and unlocked history."""
    tz = _resolve_timezone(timezone_name)
    today = datetime.now(tz).date()
    date_key = override_key or today.strftime("%m-%d")
    enabled = is_elf_enabled()

    if not enabled:
        return {
            "enabled": False,
            "name": ELF_NAME,
            "status": "Elf plugin is disabled.",
            "days_until_christmas": _days_until_christmas(today),
            "date_key": date_key,
            "image_url": None,
            "joke_question": None,
            "joke_answer": None,
            "history": [],
        }

    if date_key in ELF_SCHEDULE:
        filename, status, joke_q, joke_a = ELF_SCHEDULE[date_key]
    else:
        filename, status, joke_q, joke_a = ELF_SCHEDULE["01-03"]

    image_path = ELF_ASSETS_DIR / filename
    image_url = f"/api/elf/image/{filename}" if image_path.is_file() else None

    history = []
    for key in SCHEDULE_KEYS:
        scheduled_date = _date_for_schedule_key(key, today)
        if scheduled_date > today:
            continue
        hist_file, hist_status, hist_q, hist_a = ELF_SCHEDULE[key]
        if not (ELF_ASSETS_DIR / hist_file).is_file():
            continue
        history.append(
            {
                "date_key": key,
                "label": _format_date_label(scheduled_date),
                "status": hist_status,
                "days_until_christmas": _days_until_christmas(scheduled_date),
                "image_url": f"/api/elf/image/{hist_file}",
                "joke_question": hist_q,
                "joke_answer": hist_a,
            }
        )

    return {
        "enabled": True,
        "name": ELF_NAME,
        "status": status,
        "days_until_christmas": _days_until_christmas(today),
        "date_key": date_key,
        "image_url": image_url,
        "joke_question": joke_q,
        "joke_answer": joke_a,
        "history": history,
    }
