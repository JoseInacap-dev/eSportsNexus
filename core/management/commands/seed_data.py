"""Carga inicial de fixtures para el primer deploy.

Carga las fixtures del proyecto solo si la base está vacía y, en Postgres,
resetea las secuencias para que los nuevos registros no choquen con las
claves primarias explícitas de las fixtures.
"""

from django.apps import apps
from django.core.management import call_command
from django.core.management.base import BaseCommand
from django.core.management.color import no_style
from django.db import connection

FIXTURES = [
    "organizations.json",
    "users.json",
    "players.json",
    "staff.json",
    "tournaments.json",
    "tournament_participants.json",
    "matches.json",
    "training.json",
]


class Command(BaseCommand):
    help = "Carga las fixtures iniciales si la base de datos está vacía."

    def handle(self, *args, **options):
        Organization = apps.get_model("organizations", "Organization")
        if Organization.objects.exists():
            self.stdout.write("La base ya contiene datos; se omite el seed.")
        else:
            self.stdout.write("Base vacía: cargando fixtures iniciales...")
            call_command("loaddata", *FIXTURES, verbosity=options.get("verbosity", 1))
            self._reset_sequences()
            self.stdout.write(self.style.SUCCESS("Datos iniciales cargados correctamente."))

        # Repara las referencias de logos (archivos existentes) en cada deploy,
        # aunque el seed se haya omitido por tener datos.
        call_command("fix_logos")

    def _reset_sequences(self):
        if connection.vendor != "postgresql":
            return
        models = [model for model in apps.get_models() if not model._meta.proxy]
        statements = connection.ops.sequence_reset_sql(no_style(), models)
        if not statements:
            return
        with connection.cursor() as cursor:
            for statement in statements:
                cursor.execute(statement)
