import json
from pathlib import Path
from django.contrib.postgres.search import SearchVector
from django.db import transaction

from models import (
    Category,
    GemstoneType,
    Material,
    Product,
    ProductImage,
    Review,
)


def build_product_specs(p: dict, cat: Category, gem: GemstoneType | None, mat: Material | None) -> tuple[float, dict, str]:
    carat = float(p.get("carat_weight") or 0)
    if cat.group == "jewellery":
        weight_grams = round(max(3.8, carat * 0.2 + 4.2), 2)
    else:
        weight_grams = round(max(0.2, carat * 0.2), 2)

    if cat.slug in ("jewellery", "diamond-products"):
        size_label = "Select Ring Size (US)"
        size_options = "5 | 6 | 7 | 8 | 9 | 10"
    elif cat.slug == "beads-jewellery":
        size_label = "Strand Length"
        size_options = '16" | 18" | 20" | 24"'
    elif cat.slug in ("handicraft-products", "sacred-artifacts"):
        size_label = "Edition"
        size_options = "Standard | Temple Collector Box"
    else:
        size_label = "Presentation"
        size_options = "Loose in Gem Box | Cert + Velvet Case"

    specs = {
        "Size Label": size_label,
        "Size Options": size_options,
        "Treatment": "Natural / Unheated",
        "Alloy / Setting": mat.name if mat else "Unset Specimen",
        "Dispatch": "Insured Express Courier",
    }
    if gem and gem.mohs_hardness:
        specs["Mohs Hardness"] = gem.mohs_hardness

    kw_parts = [
        p["sku"],
        p["name"],
        cat.name,
        cat.group,
        p.get("origin", ""),
        p.get("cut_style", ""),
        p.get("certification", ""),
        gem.name if gem else "",
        mat.name if mat else "",
    ]
    keywords = " ".join(part for part in kw_parts if part)
    return weight_grams, specs, keywords


def seed_catalog() -> tuple[int, int, int, int]:
    catalog_path = Path(__file__).resolve().parents[1] / "db" / "extracted_catalog.json"
    data = json.loads(catalog_path.read_text(encoding="utf-8"))

    with transaction.atomic():
        cat_map = {}
        for c in data["categories"]:
            obj, _ = Category.objects.update_or_create(
                slug=c["slug"],
                defaults={
                    "name": c["name"],
                    "group": c["group"],
                    "description": c["description"],
                    "image_url": c["image_url"],
                    "is_featured": c["is_featured"],
                },
            )
            cat_map[c["slug"]] = obj

        gem_map = {}
        for g in data["gemstone_types"]:
            obj, _ = GemstoneType.objects.update_or_create(
                slug=g["slug"],
                defaults={
                    "name": g["name"],
                    "webgi_material_key": g["webgi_material_key"],
                    "hex_color": g["hex_color"],
                    "crystal_system": g["crystal_system"],
                    "mohs_hardness": g["mohs_hardness"],
                    "chemical_formula": g["chemical_formula"],
                    "origin": g["origin"],
                    "swatch_image": g["swatch_image"],
                },
            )
            gem_map[g["slug"]] = obj

        mat_map = {}
        for m in data["materials"]:
            obj, _ = Material.objects.update_or_create(
                slug=m["slug"],
                defaults={
                    "name": m["name"],
                    "raw_key": m["raw_key"],
                    "purity": m["purity"],
                    "hex_color": m["hex_color"],
                    "price_surcharge": m["price_surcharge"],
                    "swatch_image": m["swatch_image"],
                },
            )
            mat_map[m["slug"]] = obj

        prod_map = {}
        for p in data["products"]:
            cat = cat_map[p["category_slug"]]
            gem = gem_map.get(p["gemstone_slug"])
            mat = mat_map.get(p["material_slug"])
            weight_grams, specs, keywords = build_product_specs(p, cat, gem, mat)

            obj, _ = Product.objects.update_or_create(
                slug=p["slug"],
                defaults={
                    "sku": p["sku"],
                    "name": p["name"],
                    "category": cat,
                    "gemstone_type": gem,
                    "material": mat,
                    "short_description": p["short_description"],
                    "description": p["description"],
                    "price": p["price"],
                    "compare_at_price": p["compare_at_price"],
                    "carat_weight": p["carat_weight"],
                    "weight_grams": p.get("weight_grams") or weight_grams,
                    "origin": p["origin"],
                    "cut_style": p["cut_style"],
                    "clarity_grade": p["clarity_grade"],
                    "certification": p["certification"],
                    "stock_quantity": p["stock_quantity"],
                    "is_featured": p["is_featured"],
                    "is_new_arrival": p["is_new_arrival"],
                    "is_best_seller": p["is_best_seller"],
                    "supports_3d": p["supports_3d"],
                    "model_3d_url": p["model_3d_url"],
                    "specifications": p.get("specifications") or specs,
                    "keywords": p.get("keywords") or keywords,
                },
            )
            prod_map[p["id"]] = obj

        for pi in data["product_images"]:
            product = prod_map.get(pi["product_id"])
            if product is None:
                continue
            ProductImage.objects.update_or_create(
                product=product,
                image_url=pi["image_url"],
                defaults={
                    "alt_text": pi["alt_text"],
                    "credit": pi.get("credit", ""),
                    "source_url": pi.get("source_url", ""),
                    "is_primary": pi["is_primary"],
                    "sort_order": pi["sort_order"],
                },
            )

        # Populate PostgreSQL GIN search_vector
        Product.objects.update(
            search_vector=(
                SearchVector("name", weight="A", config="english")
                + SearchVector("keywords", "short_description", "origin", weight="B", config="english")
                + SearchVector("description", weight="C", config="english")
            )
        )

        for r in data["reviews"]:
            Review.objects.get_or_create(
                name=r["name"],
                city=r["city"],
                defaults={
                    "email": r.get("email", ""),
                    "rating": r.get("rating", 5),
                    "review": r["review"],
                    "image_url": r.get("image_url", ""),
                },
            )

        return len(cat_map), len(gem_map), len(mat_map), len(prod_map)
