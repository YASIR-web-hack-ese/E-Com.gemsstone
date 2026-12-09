from django.core.management.base import BaseCommand

from services.catalog_import import seed_catalog


class Command(BaseCommand):
    help = "Import the extracted repository catalog and update product search vectors"

    def handle(self, *args, **options):
        categories, gemstones, materials, products = seed_catalog()
        self.stdout.write(
            self.style.SUCCESS(
                f"Seeded {categories} categories, {gemstones} gemstones, "
                f"{materials} materials, {products} products + GIN search vectors."
            )
        )
