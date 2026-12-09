from django.core.management.base import BaseCommand

from models import Product
from services.catalog_import import seed_catalog


class Command(BaseCommand):
    help = "Import the extracted repository catalog and update product search vectors"

    def add_arguments(self, parser):
        parser.add_argument(
            "--if-empty",
            action="store_true",
            help="Only seed when the catalog has no products (safe for repeated production deploys).",
        )

    def handle(self, *args, **options):
        if options["if_empty"] and Product.objects.exists():
            self.stdout.write("Catalog already populated - skipping seed.")
            return
        categories, gemstones, materials, products = seed_catalog()
        self.stdout.write(
            self.style.SUCCESS(
                f"Seeded {categories} categories, {gemstones} gemstones, "
                f"{materials} materials, {products} products + GIN search vectors."
            )
        )
