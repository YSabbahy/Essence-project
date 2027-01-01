// [name, price, oldPrice, imageUrl, category]. Prices are in dollars.
const products = [
  ["Armani Stronger With You Intensely", 125, null, "images/men-01.webp", "Men"],
  ["Red Diamond", 60, null, "images/men-02.webp", "Men"],
  ["Jean Paul Gaultier Le Beau Le Parfum", 135, null, "images/men-03.webp", "Men"],
  ["Acqua di Giò Profumo", 140, null, "images/men-04.webp", "Men"],
  ["Versace Eros", 105, null, "images/men-05.webp", "Men"],
  ["Bleu de Chanel", 165, null, "images/men-06.webp", "Men"],
  ["Zara Seoul", 30, null, "images/men-07.webp", "Men"],
  ["YSL Y Eau de Parfum", 135, null, "images/men-08.webp", "Men"],
  ["Park Avenue Euphoria", 25, null, "images/men-09.webp", "Men"],
  ["Vera Wang for Men", 55, null, "images/women/women-01.webp", "Men"],
  ["Chanel Chance", 165, null, "images/women/women-02.webp", "Women"],
  ["Miss Dior", 160, null, "images/women/women-03.webp", "Women"],
  ["Armani Sun di Gioia", 110, null, "images/women/women-04.webp", "Women"],
  ["Chanel Coco Mademoiselle", 170, null, "images/women/women-05.webp", "Women"],
  ["L'Eau Laurissi", 80, null, "images/women/women-06.webp", "Women"],
  ["Dior Sauvage", 150, null, "images/dior-sauvage.webp", "Men"],
  ["Creed Aventus", 365, null, "images/creed-aventus.webp", "Men"],
  ["Paco Rabanne 1 Million", 105, null, "images/paco-rabanne-1-million.webp", "Men"],
  ["Invictus", 100, null, "images/invictus.webp", "Men"],
  ["Dolce & Gabbana The One for Men", 100, null, "images/dolce-gabbana-the-one-for-men.webp", "Men"],
  ["Prada Luna Rossa Carbon", 115, null, "images/prada-luna-rossa-carbon.webp", "Men"],
  ["Tom Ford Oud Wood", 295, null, "images/tom-ford-oud-wood.webp", "Men"],
  ["Montblanc Explorer", 90, null, "images/montblanc-explorer.webp", "Men"],
  ["Azzaro The Most Wanted", 105, null, "images/azzaro-the-most-wanted.webp", "Men"],
  ["Hugo Boss Bottled", 95, null, "images/hugo-boss-bottled.webp", "Men"],
  ["Givenchy Gentleman", 110, null, "images/givenchy-gentleman.webp", "Men"],
  ["Hermès Terre d'Hermès", 130, null, "images/hermes-terre-d-hermes.webp", "Men"],
  ["Valentino Uomo Born in Roma", 125, null, "images/valentino-uomo-born-in-roma.webp", "Men"],
  ["YSL Libre", 150, null, "images/ysl-libre.webp", "Women"],
  ["Lancôme La Vie Est Belle", 140, null, "images/lancome-la-vie-est-belle.webp", "Women"],
  ["Dior J'adore", 165, null, "images/dior-j-adore.webp", "Women"],
  ["Chanel No. 5", 170, null, "images/chanel-no-5.webp", "Women"],
  ["Gucci Bloom", 145, null, "images/gucci-bloom.webp", "Women"],
  ["Carolina Herrera Good Girl", 135, null, "images/carolina-herrera-good-girl.webp", "Women"],
  ["Viktor & Rolf Flowerbomb", 170, null, "images/viktor-rolf-flowerbomb.webp", "Women"],
  ["Marc Jacobs Daisy", 110, null, "images/marc-jacobs-daisy.webp", "Women"],
  ["Versace Bright Crystal", 100, null, "images/versace-bright-crystal.webp", "Women"],
  ["Dolce & Gabbana Light Blue", 105, null, "images/dolce-gabbana-light-blue.webp", "Women"],
  ["Prada Paradoxe", 150, null, "images/prada-paradoxe.webp", "Women"],
  ["Burberry Her", 135, null, "images/burberry-her.webp", "Women"],
  ["Givenchy L'Interdit", 130, null, "images/givenchy-l-interdit.webp", "Women"],
  ["Valentino Donna Born in Roma", 150, null, "images/valentino-donna-born-in-roma.webp", "Women"],
  ["Narciso Rodriguez For Her", 125, null, "images/narciso-rodriguez-for-her.webp", "Women"],
  ["Jo Malone Peony & Blush Suede", 165, null, "images/jo-malone-peony-blush-suede.webp", "Women"],
  ["Mugler Angel", 140, null, "images/mugler-angel.webp", "Women"],
  ["Kilian Good Girl Gone Bad", 295, null, "images/kilian-good-girl-gone-bad.webp", "Women"],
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
