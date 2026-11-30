import json
from pathlib import Path

from django.conf import settings
from django.core.files.storage import default_storage
from django.core.management.base import BaseCommand

from organizations.models import Organization, Team

LOGO_DIR = "organizations/logos"
LOGO_EXTS = ("png", "jpg", "jpeg", "webp", "avif", "gif", "svg")


def _exists(rel_name):
    """True si ``rel_name`` es una ruta no vacia que existe en el storage."""
    if not rel_name:
        return False
    try:
        return default_storage.exists(rel_name)
    except Exception:
        return False


def _load_logo_map():
    """Lee el mapeo slug -> archivo para logos subidos con nombre opaco."""
    path = Path(settings.BASE_DIR) / "fixtures" / "logo_map.json"
    if not path.exists():
        return {}
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {}


class Command(BaseCommand):
    help = (
        "Repara las referencias de logo de organizaciones y equipos para que "
        "apunten solo a archivos existentes. Es idempotente."
    )

    def add_arguments(self, parser):
        parser.add_argument(
            "--dry-run",
            action="store_true",
            help="Muestra los cambios sin guardarlos en la base de datos.",
        )

    def handle(self, *args, **options):
        dry_run = options["dry_run"]
        logo_map = _load_logo_map()
        org_changes = 0
        team_changes = 0

        for org in Organization.objects.all():
            current = org.logo.name if org.logo else None
            if _exists(current):
                continue

            changed = False
            candidate = None
            for ext in LOGO_EXTS:
                rel = f"{LOGO_DIR}/{org.slug}.{ext}"
                if _exists(rel):
                    candidate = rel
                    break
            if candidate is None:
                mapped = logo_map.get(org.slug)
                if _exists(mapped):
                    candidate = mapped

            if candidate:
                if org.logo:
                    org.logo.name = candidate
                else:
                    org.logo = candidate
                changed = True
                self.stdout.write(f"ORG  {org.slug}: logo -> {candidate}")
            elif org.logo:
                org.logo = None
                changed = True
                self.stdout.write(f"ORG  {org.slug}: logo inexistente limpiado")

            if changed:
                org_changes += 1
                if not dry_run:
                    org.save(update_fields=["logo"])

        for team in Team.objects.select_related("organization"):
            current = team.logo.name if team.logo else None
            if _exists(current):
                continue

            changed = False
            org = team.organization
            org_logo = org.logo.name if _exists(org.logo.name if org.logo else None) else None
            if org_logo:
                if team.logo:
                    team.logo.name = org_logo
                else:
                    team.logo = org_logo
                changed = True
                self.stdout.write(f"TEAM {team.slug or team.pk}: logo -> {org_logo}")
            elif team.logo:
                team.logo = None
                changed = True
                self.stdout.write(f"TEAM {team.slug or team.pk}: logo inexistente limpiado")

            if changed:
                team_changes += 1
                if not dry_run:
                    team.save(update_fields=["logo"])

        prefix = "[dry-run] " if dry_run else ""
        self.stdout.write(
            self.style.SUCCESS(
                f"{prefix}fix_logos: {org_changes} organizaciones, "
                f"{team_changes} equipos actualizados"
            )
        )
