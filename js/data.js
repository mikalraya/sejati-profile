/* Menu Sejati, disalin dari papan menu yang dikirim.
   Cara mengubah:
   - rek: 1    menandai menu rekomendasi (tanda bintang di papan menu)
   - kata      kata lain yang juga ditemukan oleh pencarian
   - harga     isi angka rupiah, contoh: { n: 'Magic', harga: 28000 }. Selama kosong, harga tidak ditampilkan. */
window.SEJATI = {
  menu: [
    { id: 'signature-coffee', kata: 'kopi', nama: 'Signature Coffee', sisi: 'minum', rek: 1, isi: [
      { n: 'Coffee Sejati' }, { n: 'Coffee Sejati Botol' }, { n: 'Coffee Sejati 1 Liter' }, { n: 'Ice Black Sutaatmaja' },
      { n: 'Butter Cream Tiramisu' }, { n: 'Matchaberry' }, { n: 'Fluffy Rose' }] },
    { id: 'coffee', kata: 'kopi', nama: 'Coffee', sisi: 'minum', isi: [
      { n: 'Magic' }, { n: 'Dirty Latte', rek: 1 }, { n: 'Coffee Latte' }, { n: 'Vanilla Latte' }, { n: 'Hazelnut Latte' }, { n: 'Caramel Latte' },
      { n: 'Cappuccino' }, { n: 'Mochaccino' }, { n: 'Americano', rek: 1 }, { n: 'Espresso' }, { n: 'Biscoff Latte', rek: 1 }, { n: 'Add on Arabica' }] },
    { id: 'coffee-filter', kata: 'kopi saring seduh', nama: 'Coffee Filter', sisi: 'minum', isi: [
      { n: 'V60' }, { n: 'Japanese', rek: 1 }, { n: 'Coffee Lemon', rek: 1 }] },
    { id: 'coconut', kata: 'kelapa', nama: 'Coconut Series', sisi: 'minum', rek: 1, isi: [
      { n: 'Coconut Matcha' }, { n: 'Coconut Taro' }, { n: 'Coconut Coffee' }, { n: 'Coconut Strawberry' }] },
    { id: 'non-coffee', kata: 'teh susu', nama: 'Non Coffee', sisi: 'minum', isi: [
      { n: 'Klepon', rek: 1 }, { n: 'Teh Manis' }, { n: 'Thai Tea' }, { n: 'Green Tea' }, { n: 'Lychee Tea' }, { n: 'Lemon Tea' }, { n: 'Red Velvet' },
      { n: 'Chocolate' }, { n: 'Taro', rek: 1 }, { n: 'Matcha' }, { n: 'Milk Hazelnut' }, { n: 'Milk Biscoff', rek: 1 }, { n: 'Milk Caramel' },
      { n: 'Milk Vanilla' }, { n: 'Milk Strawberry' }, { n: 'Lychee Yakult' }, { n: 'Mineral Water' }] },
    { id: 'mocktail', nama: 'Mocktail', sisi: 'minum', isi: [
      { n: 'Impresso', rek: 1 }, { n: 'Candy Rush' }, { n: 'Estelle', rek: 1 }] },

    { id: 'signature-main', kata: 'makan berat', nama: 'Signature Main Course', sisi: 'makan', rek: 1, isi: [
      { n: 'Mie Ukong' }, { n: 'Mie Sutaatmaja' }, { n: 'Nasi Goreng Rendang' }] },
    { id: 'main-course', kata: 'makan berat', nama: 'Main Course', sisi: 'makan', isi: [
      { n: 'Ayam Sambel Ijo', rek: 1 }, { n: 'Nasi Goreng Telor' }, { n: 'Nasi Goreng Ayam' }, { n: 'Nasi Goreng Cumi', rek: 1 }, { n: 'Nasi Oseng Cumi' },
      { n: 'Sate Taichan', rek: 1 }, { n: 'Ricebowl Salted Egg', rek: 1 }, { n: 'Ricebowl Barbeque', rek: 1 }, { n: 'Ricebowl Black Pepper' },
      { n: 'Ricebowl Beef Mentega', rek: 1 }, { n: 'Ricebowl Beef Teriyaki' }, { n: 'Chicken Katsu Barbeque' }, { n: 'Chicken Katsu Mushroom', rek: 1 },
      { n: 'Chicken Katsu Sambal Matah' }, { n: 'Spaghetti Bolognese' }, { n: 'Spaghetti Carbonara' }] },
    { id: 'dessert', kata: 'manis', nama: 'Dessert', sisi: 'makan', isi: [{ n: 'Banana Cheese', rek: 1 }, { n: 'Bola Ubi' }] },
    { id: 'pastry', nama: 'Pastry', sisi: 'makan', isi: [{ n: 'Pastry, semua varian' }] },
    { id: 'bites', kata: 'camilan', nama: 'Bites', sisi: 'makan', isi: [
      { n: 'Kentang Sosis' }, { n: 'Kentang Nugget' }, { n: 'Otak-otak', rek: 1 }, { n: 'Onion Ring' }, { n: 'Tahu Cabe Garam', rek: 1 },
      { n: 'Rujak Cireng' }, { n: 'Enoki Krispy' }, { n: 'Mix Platter', rek: 1 }] },
    { id: 'dimsum', kata: 'camilan', nama: 'Dimsum', sisi: 'makan', isi: [
      { n: 'Lumpia Ayam Goreng', rek: 1 }, { n: 'Lumpia Udang Goreng' }, { n: 'Nori', rek: 1 }, { n: 'Ayam Kulit Tahu' }, { n: 'Udang Kulit Tahu' },
      { n: 'Siomay Ayam' }, { n: 'Siomay Ayam Pedas', rek: 1 }] },
    { id: 'toast', kata: 'roti bakar', nama: 'Toast', sisi: 'makan', isi: [
      { n: 'Toast Chocolate' }, { n: 'Toast Cheese' }, { n: 'Toast Matcha' }, { n: 'Toast Mix', rek: 1 }] }
  ]
};
