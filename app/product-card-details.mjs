// Compact storefront card metadata, derived from the existing catalogue payload.
// Keep long marketing/SEO copy on the PDP rather than rendering it on a card.
const shapes = [
  "Round",
  "Oval",
  "Cushion",
  "Emerald",
  "Pear",
  "Princess",
  "Radiant",
  "Asscher",
  "Marquise",
  "Heart",
  "Baguette",
];
const clean = (value) => (typeof value === "string" ? value.trim() : "");
const asList = (value) => (Array.isArray(value) ? value : value ? [value] : []);

function cardCategory(product) {
  // The storefront has a broad "Rings" category; show the more specific type
  // only when it is explicitly present in the product title.
  const category = clean(product.category);
  const title = clean(product.name);
  if (category === "Rings") {
    if (/\bengagement rings?\b/i.test(title)) return "Engagement Rings";
    if (/\b(?:wedding|eternity)\s+(?:rings?|bands?)\b/i.test(title)) {
      const match = title.match(/\b(wedding|eternity)\s+(ring|band)s?\b/i);
      return (
        match
          .slice(1)
          .map((word) => word[0].toUpperCase() + word.slice(1).toLowerCase())
          .join(" ") + "s"
      );
    }
  }
  return category === "All jewellery" ? "" : category;
}

export function productCardDetails(product) {
  const listing = product.erp_listing;
  const category = cardCategory(product);
  if (!listing) {
    // Original catalogue cards already carry short, curated specifications.
    // Never fall back to an arbitrary long product or SEO description.
    const short = clean(product.description);
    return [short.length <= 64 ? short : "", category]
      .filter(Boolean)
      .join(" · ");
  }
  const origins = [
    ...new Set(
      asList(listing.origin)
        .map((value) => {
          const origin = clean(value)
            .toLowerCase()
            .replace(/[\s_]+/g, "-");
          return origin === "natural"
            ? "Natural"
            : origin === "lab-grown"
              ? "Lab-grown"
              : "";
        })
        .filter(Boolean),
    ),
  ];
  const shape = shapes.find(
    (shape) =>
      clean(listing.shape)
        .toLowerCase()
        .replace(/[- ]cut$/, "") === shape.toLowerCase(),
  );
  // Plain-metal and personalised products have no diamond options.
  const hasDiamond =
    origins.length ||
    asList(listing.carats).some((value) => parseFloat(value) > 0);
  return [
    hasDiamond && shape ? shape + "-cut diamond" : "",
    origins.join(" / "),
    category,
  ]
    .filter(Boolean)
    .join(" · ");
}
