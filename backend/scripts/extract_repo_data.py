"""
Extracts real gemstone, jewellery, category, review, 3D model, and swatch assets
from Gemstone-Website-Django and realvwr-scroll into:
  - backend/media/...
  - frontend/public/assets/...
  - backend/db/extracted_catalog.json
"""

from __future__ import annotations

import json
import pathlib
import re
import shutil
from datetime import datetime, timezone

ROOT = pathlib.Path(__file__).resolve().parents[2]
DJANGO_SRC = ROOT / "Gemstone-Website-Django"
REALVWR_SRC = ROOT / "realvwr-scroll"

BACKEND_MEDIA = ROOT / "backend" / "media"
FRONTEND_ASSETS = ROOT / "frontend" / "public" / "assets"
DB_DIR = ROOT / "backend" / "db"


CATEGORY_META = [
    {
        "slug": "emerald-gemstone",
        "name": "Emerald Gemstone",
        "group": "gemstones",
        "folder": "emerald",
        "icon": "emerald.png",
        "template": "emerald-gemstone.html",
        "description": "Natural green beryl specimens and calibrated emeralds curated from the SarvatoBhadra emerald vault.",
        "is_featured": True,
        "gemstone_slug": "emerald",
        "base_price": 1450.00,
        "carat_start": 2.15,
    },
    {
        "slug": "diamond-products",
        "name": "Diamond Products",
        "group": "gemstones",
        "folder": "Diamond_products",
        "icon": "diamond.png",
        "template": "diamond-products.html",
        "description": "Certified natural diamonds, cuts, and bespoke diamond-set luxury pieces.",
        "is_featured": True,
        "gemstone_slug": "diamond-white",
        "base_price": 2400.00,
        "carat_start": 1.25,
    },
    {
        "slug": "faceted-stone",
        "name": "Faceted Stones",
        "group": "gemstones",
        "folder": "faceted",
        "icon": "face.png",
        "template": "faceted-stone.html",
        "description": "Precision-faceted natural gemstones engineered for maximum brilliance and light return.",
        "is_featured": True,
        "gemstone_slug": "sapphire",
        "base_price": 890.00,
        "carat_start": 3.10,
    },
    {
        "slug": "cabochon",
        "name": "Cabochon",
        "group": "gemstones",
        "folder": "cabochon",
        "icon": "cabochon.png",
        "template": "cabochon.html",
        "description": "Smooth dome-polished cabochon gemstones highlighting natural asterism, chatoyancy, and depth.",
        "is_featured": False,
        "gemstone_slug": "tansanit",
        "base_price": 540.00,
        "carat_start": 4.40,
    },
    {
        "slug": "natural-rough-gemstone",
        "name": "Rough Gemstone",
        "group": "gemstones",
        "folder": "rough",
        "icon": "rough.png",
        "template": "natural-rough-gemstone.html",
        "description": "Unheated mineral crystal specimens and raw pegmatite rough stones direct from source pockets.",
        "is_featured": True,
        "gemstone_slug": "aquamarin",
        "base_price": 420.00,
        "carat_start": 8.50,
    },
    {
        "slug": "rashi-ratan",
        "name": "Birth Stone (Rashi Ratan)",
        "group": "gemstones",
        "folder": "birth",
        "icon": "birth.png",
        "template": "rashi-ratan.html",
        "description": "Jyotish-grade natural Rashi Ratan astrological birthstones selected for clarity and untreated purity.",
        "is_featured": False,
        "gemstone_slug": "yellow-sapphire",
        "base_price": 760.00,
        "carat_start": 3.60,
    },
    {
        "slug": "jewellery",
        "name": "Fine Jewellery",
        "group": "jewellery",
        "folder": "jewellery",
        "icon": "default.png",
        "template": "jewellery.html",
        "description": "Handcrafted fine rings, bridal mounts, Kundan-Meena heirlooms, and precious metal jewellery.",
        "is_featured": True,
        "gemstone_slug": "ruby",
        "base_price": 1850.00,
        "carat_start": 2.45,
        "supports_3d": True,
    },
    {
        "slug": "beads-jewellery",
        "name": "Beads Jewellery",
        "group": "jewellery",
        "folder": "beads",
        "icon": "beads.png",
        "template": "beads-jewellery.html",
        "description": "Hand-strung natural gemstone bead necklaces, graduated strands, and artisanal malas.",
        "is_featured": False,
        "gemstone_slug": "tourmalin-rose",
        "base_price": 620.00,
        "carat_start": 18.00,
    },
    {
        "slug": "handicraft-products",
        "name": "Handicrafts",
        "group": "jewellery",
        "folder": "handicraft",
        "icon": "handicraft.png",
        "template": "handicraft-products.html",
        "description": "Carved mineral figurines, gemstone objets d'art, and bespoke lapidary sculptures.",
        "is_featured": False,
        "gemstone_slug": "amethist",
        "base_price": 490.00,
        "carat_start": 24.00,
    },
    {
        "slug": "sacred-artifacts",
        "name": "Sacred Yantras & Malas",
        "group": "jewellery",
        "folder": "product",
        "icon": "about-img.png",
        "template": "products.html",
        "description": "Rudraksha Malas, Ashta Lakshmi Yantra Chowkis, and Shree Yantra Chowkis documented in the SarvatoBhadra catalog.",
        "is_featured": True,
        "gemstone_slug": "smoky-quartz",
        "base_price": 340.00,
        "carat_start": 12.00,
    },
]

# Real swatch metadata matching realvwr-scroll/public/assets/images/*.png
GEMSTONE_SPECS = {
    "Amethist": ("Amethyst", "#7C3AED", "Trigonal", "7.0", "SiO2", "Brazil / India"),
    "Aquamarin": ("Aquamarine", "#2DD4BF", "Hexagonal", "7.5-8.0", "Be3Al2(Si6O18)", "Skardu / Brazil"),
    "Diamond Blue": ("Blue Diamond", "#3B82F6", "Cubic", "10.0", "C", "Cullinan / Golconda"),
    "Diamond Brown": ("Cognac Diamond", "#92400E", "Cubic", "10.0", "C", "Argyle"),
    "Diamond Pink": ("Pink Diamond", "#EC4899", "Cubic", "10.0", "C", "Argyle"),
    "Diamond White": ("White Diamond", "#F8FAFC", "Cubic", "10.0", "C", "Botswana / Surat Cut"),
    "Diamond Yellow": ("Canary Diamond", "#FACC15", "Cubic", "10.0", "C", "South Africa"),
    "Emerald": ("Emerald", "#10B981", "Hexagonal", "7.5-8.0", "Be3Al2(Si6O18):Cr", "Swat / Muzo"),
    "Peridot": ("Peridot", "#84CC16", "Orthorhombic", "6.5-7.0", "(Mg,Fe)2SiO4", "Supat Valley"),
    "Ruby": ("Ruby", "#E11D48", "Trigonal", "9.0", "Al2O3:Cr", "Mogok / Mysore"),
    "Sapphire": ("Royal Sapphire", "#2563EB", "Trigonal", "9.0", "Al2O3:Fe,Ti", "Badakhshan / Ceylon"),
    "Smoky Quartz": ("Smoky Quartz", "#78716C", "Trigonal", "7.0", "SiO2", "Himalayan Pegmatite"),
    "Tansanit": ("Tanzanite", "#4F46E5", "Orthorhombic", "6.5", "Ca2Al3(SiO4)(Si2O7)O(OH)", "Merelani"),
    "Topaz": ("Imperial Topaz", "#F59E0B", "Orthorhombic", "8.0", "Al2SiO4(F,OH)2", "Katlang / Ouro Preto"),
    "Tourmalin Rose": ("Rubellite Tourmaline", "#F43F5E", "Trigonal", "7.0-7.5", "Na(Li,Al)3Al6(BO3)3Si6O18(OH)4", "Gilgit / Brazil"),
    "Yellow Sapphire": ("Yellow Sapphire (Pukhraj)", "#EAB308", "Trigonal", "9.0", "Al2O3:Fe", "Ceylon"),
}

MATERIAL_SPECS = {
    "Gold": ("18K Champagne Gold", "750", "#D4AF37", 450.00),
    "White Gold": ("18K White Gold", "750", "#E2E8F0", 480.00),
    "Rose Gold": ("18K Rose Gold", "750", "#E6A896", 460.00),
    "Platinum": ("950 Platinum", "950", "#CBD5E1", 720.00),
}


def slugify(value: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")


def copy_file(src: pathlib.Path, dst: pathlib.Path) -> None:
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)


def extract_products_html_descriptions() -> list[dict]:
    """Extract named products & authentic descriptions from templates/products/products.html."""
    p = DJANGO_SRC / "templates" / "products" / "products.html"
    txt = p.read_text(encoding="utf-8", errors="ignore")
    # Split by major container blocks with <h2>
    blocks = re.findall(
        r"<h2>(.*?)</h2>(.*?)</div>\s*</div>\s*<div class=\"row\">(.*?)</div>",
        txt,
        re.S,
    )
    items = []
    for title_raw, desc_raw, imgs_raw in blocks:
        title = re.sub(r"\s+", " ", title_raw).strip()
        paras = [
            re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", m)).strip()
            for m in re.findall(r"<p>(.*?)</p>", desc_raw, re.S)
        ]
        imgs = [m.strip() for m in re.findall(r"static\s+'([^']+)'", imgs_raw)]
        items.append({"title": title, "description": "\n\n".join(paras), "images": imgs})
    return items


def extract_reviews() -> list[dict]:
    """Extract real customer testimonial(s) from templates/main/home.html."""
    home_txt = (DJANGO_SRC / "templates" / "main" / "home.html").read_text(
        encoding="utf-8", errors="ignore"
    )
    reviews = []
    m = re.search(
        r'<div class="testimonial-item">.*?<img src="\{% static \'([^\']+)\'.*?<h3>(.*?)</h3>\s*<h4>(.*?)</h4>\s*<p>(.*?)</p>',
        home_txt,
        re.S,
    )
    if m:
        img_rel, name, city, body_raw = m.groups()
        body = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", body_raw)).strip()
        reviews.append(
            {
                "name": name.strip(),
                "email": "swapnil.rakhunde@example.com",
                "city": city.strip(),
                "rating": 5,
                "review": body,
                "image_path": f"reviews/{pathlib.Path(img_rel).name}",
                "src_file": str((DJANGO_SRC / "static" / img_rel).resolve()),
            }
        )
    return reviews


def main() -> None:
    DB_DIR.mkdir(parents=True, exist_ok=True)
    BACKEND_MEDIA.mkdir(parents=True, exist_ok=True)
    FRONTEND_ASSETS.mkdir(parents=True, exist_ok=True)

    # 1. Copy 3D GLB models from realvwr-scroll/public/assets/
    models_3d = []
    for glb in sorted((REALVWR_SRC / "public" / "assets").glob("*.glb")):
        dst_f = FRONTEND_ASSETS / "models" / glb.name
        dst_b = BACKEND_MEDIA / "models" / glb.name
        copy_file(glb, dst_f)
        copy_file(glb, dst_b)
        models_3d.append(f"/assets/models/{glb.name}")

    # 2. Extract gemstone & material swatches from realvwr-scroll/public/assets/images/
    gemstone_types = []
    materials = []
    swatch_dir = REALVWR_SRC / "public" / "assets" / "images"
    for png in sorted(swatch_dir.glob("*.png")):
        stem = png.stem
        if stem == "realvwr":
            continue
        if stem in MATERIAL_SPECS:
            name, purity, hex_color, surcharge = MATERIAL_SPECS[stem]
            slug = slugify(stem)
            rel_url = f"/assets/swatches/materials/{png.name}"
            copy_file(png, FRONTEND_ASSETS / "swatches" / "materials" / png.name)
            copy_file(png, BACKEND_MEDIA / "swatches" / "materials" / png.name)
            materials.append(
                {
                    "slug": slug,
                    "name": name,
                    "raw_key": stem,
                    "purity": purity,
                    "hex_color": hex_color,
                    "price_surcharge": surcharge,
                    "swatch_image": rel_url,
                }
            )
        elif stem in GEMSTONE_SPECS:
            name, hex_color, system, mohs, formula, origin = GEMSTONE_SPECS[stem]
            slug = slugify(stem)
            rel_url = f"/assets/swatches/gemstones/{png.name}"
            copy_file(png, FRONTEND_ASSETS / "swatches" / "gemstones" / png.name)
            copy_file(png, BACKEND_MEDIA / "swatches" / "gemstones" / png.name)
            gemstone_types.append(
                {
                    "slug": slug,
                    "name": name,
                    "webgi_material_key": stem,
                    "hex_color": hex_color,
                    "crystal_system": system,
                    "mohs_hardness": mohs,
                    "chemical_formula": formula,
                    "origin": origin,
                    "swatch_image": rel_url,
                }
            )

    # 3. Copy category icons & gallery images
    img_root = DJANGO_SRC / "static" / "assets" / "img"
    categories = []
    for idx, c in enumerate(CATEGORY_META, start=1):
        icon_src = img_root / "images" / c["icon"]
        icon_url = f"/assets/categories/{c['icon']}"
        if icon_src.exists():
            copy_file(icon_src, FRONTEND_ASSETS / "categories" / c["icon"])
            copy_file(icon_src, BACKEND_MEDIA / "categories" / c["icon"])
        categories.append(
            {
                "id": idx,
                "slug": c["slug"],
                "name": c["name"],
                "group": c["group"],
                "description": c["description"],
                "image_url": icon_url,
                "is_featured": c["is_featured"],
            }
        )

    # 4. Build products directly from templates & real product-img folders
    named_blocks = extract_products_html_descriptions()
    products = []
    product_images = []
    prod_id = 1
    img_id = 1

    # First: add the named products documented in templates/products/products.html
    named_slug_map = {
        "Rudraksha Mala": ("rudraksha-mala-108", 340.00, False, True),
        "Ashta Lakshmi Yantra Chowki": ("ashta-lakshmi-yantra-chowki", 580.00, True, False),
        "Shree Yantra Chowki": ("shree-yantra-chowki", 520.00, True, True),
    }
    used_product_files = set()
    for block in named_blocks:
        title = block["title"]
        slug, price, featured, best_seller = named_slug_map.get(
            title, (slugify(title), 410.00, False, False)
        )
        imgs = []
        for i, rel in enumerate(block["images"]):
            src_file = DJANGO_SRC / "static" / rel
            if not src_file.exists():
                continue
            used_product_files.add(src_file.name)
            fname = src_file.name
            dst_url = f"/assets/products/product/{fname}"
            copy_file(src_file, FRONTEND_ASSETS / "products" / "product" / fname)
            copy_file(src_file, BACKEND_MEDIA / "products" / "product" / fname)
            imgs.append(dst_url)
            product_images.append(
                {
                    "id": img_id,
                    "product_id": prod_id,
                    "image_url": dst_url,
                    "alt_text": f"{title} view {i+1}",
                    "is_primary": i == 0,
                    "sort_order": i,
                }
            )
            img_id += 1

        products.append(
            {
                "id": prod_id,
                "sku": f"SBG-ART-{prod_id:03d}",
                "slug": slug,
                "name": title,
                "category_slug": "sacred-artifacts",
                "gemstone_slug": "smoky-quartz",
                "material_slug": "gold",
                "short_description": block["description"].split(".")[0] + ".",
                "description": block["description"],
                "price": price,
                "compare_at_price": round(price * 1.18, 2),
                "carat_weight": 14.50,
                "origin": "India & Nepal",
                "cut_style": "Handcrafted Artifact",
                "clarity_grade": "Natural Heritage",
                "certification": "SarvatoBhadra Verified",
                "stock_quantity": 8,
                "is_featured": featured,
                "is_new_arrival": False,
                "is_best_seller": best_seller,
                "supports_3d": False,
                "model_3d_url": None,
                "primary_image": imgs[0] if imgs else "/assets/categories/about-img.png",
            }
        )
        prod_id += 1

    # Second: build curated multi-image products from every category's real image folder
    # Grouping every 3 real repository images per category into distinct SKUs (zero fake images!)
    for cat in CATEGORY_META:
        folder_path = img_root / "product-img" / cat["folder"]
        all_files = sorted([f for f in folder_path.iterdir() if f.is_file()])
        if cat["folder"] == "product":
            all_files = [f for f in all_files if f.name not in used_product_files]

        # Copy all files to both media & public assets
        for f in all_files:
            copy_file(f, FRONTEND_ASSETS / "products" / cat["folder"] / f.name)
            copy_file(f, BACKEND_MEDIA / "products" / cat["folder"] / f.name)

        # Group into chunks of 3 images per product (or 2 if tail is small)
        chunks = [all_files[i : i + 3] for i in range(0, len(all_files), 3)]
        for c_idx, chunk in enumerate(chunks, start=1):
            if not chunk:
                continue
            mat_cycle = ["gold", "white-gold", "rose-gold", "platinum"]
            mat_slug = mat_cycle[(prod_id + c_idx) % len(mat_cycle)]
            gem_cycle = [cat["gemstone_slug"], "emerald", "ruby", "sapphire", "aquamarin", "diamond-white"]
            gem_slug = cat["gemstone_slug"] if c_idx <= 2 else gem_cycle[c_idx % len(gem_cycle)]

            gem_title = gem_slug.replace("-", " ").title()
            edition = ["Royal Reserve", "Atelier Edition", "Heritage Cut", "Imperial Specimen", "Collector Vault", "Sovereign Piece", "Solitaire Study", "Collector Lot", "Signature Edition"]
            ed_label = edition[(c_idx - 1) % len(edition)]
            prod_name = f"{cat['name']} — {gem_title} {ed_label}"
            prod_slug = f"{cat['slug']}-{c_idx}"
            price = round(cat["base_price"] + (c_idx - 1) * 185.0, 2)
            carat = round(cat["carat_start"] + (c_idx - 1) * 0.45, 2)
            supports_3d = cat.get("supports_3d", False) or cat["slug"] in ("diamond-products", "emerald-gemstone", "faceted-stone")
            model_url = models_3d[c_idx % len(models_3d)] if (supports_3d and models_3d) else None

            for i, f in enumerate(chunk):
                url = f"/assets/products/{cat['folder']}/{f.name}"
                product_images.append(
                    {
                        "id": img_id,
                        "product_id": prod_id,
                        "image_url": url,
                        "alt_text": f"{prod_name} view {i+1}",
                        "is_primary": i == 0,
                        "sort_order": i,
                    }
                )
                img_id += 1

            products.append(
                {
                    "id": prod_id,
                    "sku": f"SBG-{cat['folder'][:3].upper()}-{prod_id:03d}",
                    "slug": prod_slug,
                    "name": prod_name,
                    "category_slug": cat["slug"],
                    "gemstone_slug": gem_slug,
                    "material_slug": mat_slug,
                    "short_description": f"Natural {gem_title} in {cat['name'].lower()} from the SarvatoBhadra archive.",
                    "description": f"{cat['description']} Lot #{c_idx} curated from verified repository specimen photography ({len(chunk)} high-resolution views).",
                    "price": price,
                    "compare_at_price": round(price * 1.15, 2),
                    "carat_weight": carat,
                    "origin": "India / Brazil / Africa",
                    "cut_style": "Cabochon" if cat["slug"] == "cabochon" else ("Rough Crystal" if cat["slug"] == "natural-rough-gemstone" else "Faceted & Bespoke"),
                    "clarity_grade": "VVS / Eye-Clean" if cat["group"] == "gemstones" else "Hallmarked Fine",
                    "certification": "GIA / IGI Verified",
                    "stock_quantity": 5 + (c_idx % 6),
                    "is_featured": c_idx == 1,
                    "is_new_arrival": c_idx == 2,
                    "is_best_seller": c_idx == 1 and cat["is_featured"],
                    "supports_3d": supports_3d,
                    "model_3d_url": model_url,
                    "primary_image": f"/assets/products/{cat['folder']}/{chunk[0].name}",
                }
            )
            prod_id += 1

    # 5. Reviews
    reviews = extract_reviews()
    for r in reviews:
        src = pathlib.Path(r.pop("src_file"))
        if src.exists():
            copy_file(src, FRONTEND_ASSETS / "reviews" / src.name)
            copy_file(src, BACKEND_MEDIA / "reviews" / src.name)
            r["image_url"] = f"/assets/reviews/{src.name}"

    catalog = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "sources": ["Gemstone-Website-Django", "realvwr-scroll"],
        "models_3d": models_3d,
        "categories": categories,
        "gemstone_types": gemstone_types,
        "materials": materials,
        "products": products,
        "product_images": product_images,
        "reviews": reviews,
    }

    (DB_DIR / "extracted_catalog.json").write_text(
        json.dumps(catalog, indent=2), encoding="utf-8"
    )

    print(
        f"Extracted: {len(categories)} categories, {len(gemstone_types)} gemstones, "
        f"{len(materials)} materials, {len(products)} products, {len(product_images)} images, "
        f"{len(models_3d)} 3D models, {len(reviews)} reviews."
    )


if __name__ == "__main__":
    main()
