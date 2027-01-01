// [name, price, oldPrice, imageUrl, category]. Prices are in dollars.
const products = [
  ["Midnight Oud", 180.0, null, "images/men-01.webp", "Men"],
  ["Golden Amber", 178.5, 210.0, "images/men-02.webp", "Men"],
  ["Velvet Rose", 195.0, null, "images/men-03.webp", "Men"],
  ["Dark Incense", 200.0, 250.0, "images/men-04.webp", "Men"],
  ["Noir Musk", 165.0, null, "images/men-05.webp", "Men"],
  ["Saffron Bloom", 202.5, 225.0, "images/men-06.webp", "Men"],
  ["Ember Wood", 240.0, null, "images/men-07.webp", "Men"],
  ["White Oud", 206.25, 275.0, "images/men-08.webp", "Men"],
  ["Suede Vetiver", 215.0, null, "images/men-09.webp", "Men"],
  ["Rose Élixir", 161.5, 190.0, "images/women/women-01.webp", "Women"],
  ["Iris Silk", 175.0, null, "images/women/women-02.webp", "Women"],
  ["Jasmine Veil", 164.0, 205.0, "images/women/women-03.webp", "Women"],
  ["Blush Peony", 160.0, null, "images/women/women-04.webp", "Women"],
  ["Amber Blossom", 207.0, 230.0, "images/women/women-05.webp", "Women"],
  ["White Tuberose", 185.0, null, "images/women/women-06.webp", "Women"],
];

export const STARTING_STOCK = 10;
const cents = (amount) => (amount === null ? null : Math.round(amount * 100));

export async function seed(client) {
  const { rowCount } = await client.query("SELECT 1 FROM products LIMIT 1");
  if (rowCount) return;

  for (const [name, price, oldPrice, imageUrl, category] of products) {
    await client.query(
      `INSERT INTO products (name, price_cents, old_price_cents, image_url, category, stock)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [name, cents(price), cents(oldPrice), imageUrl, category, STARTING_STOCK],
    );
  }
}
