-- ============================================================================
-- Loefella Bakery — Idempotent Seed Data
-- Categories: 7, Menu items: 52, Catering packages: 3
-- ============================================================================

INSERT INTO public.shop_settings (id, name, tagline, address, instagram, facebook, tiktok, email, phone, hours, delivery_fee)
VALUES (
  'default',
  'Loefella',
  'Bringing warmth to your day.',
  'Ruko Newton Timur No. 101, Jl. Scientia Square Utara, Tangerang',
  'loefella',
  'loefella',
  'loefella',
  'loefella@gmail.com',
  '012-3456789',
  '[{"days":"Monday – Friday","time":"8:00 AM – 10:00 PM"},{"days":"Saturday – Sunday","time":"10:00 AM – 8:00 PM"}]'::jsonb,
  35000
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  tagline = EXCLUDED.tagline,
  address = EXCLUDED.address,
  instagram = EXCLUDED.instagram,
  facebook = EXCLUDED.facebook,
  tiktok = EXCLUDED.tiktok,
  email = EXCLUDED.email,
  phone = EXCLUDED.phone,
  hours = EXCLUDED.hours,
  delivery_fee = EXCLUDED.delivery_fee,
  updated_at = now();

INSERT INTO public.categories (id, label, blurb, sort_order) VALUES
  ('breads', 'Breads', 'Soft buns with a savoury heart, on the shelf when the doors open.', 1),
  ('donuts', 'Donuts', 'Sweet glazes on top, or a savoury surprise inside.', 2),
  ('chiffon', 'Chiffon & Roll Cakes', 'Light-as-air sponges, rolled, whipped or baked into muffins.', 3),
  ('cakes', 'Cakes', 'Whole 16 cm cakes for birthdays and Sunday tables.', 4),
  ('pastries', 'Pastries & Danishes', 'Buttery layers and golden pies, sweet or savoury inside.', 5),
  ('puddings', 'Puddings', 'Silky chilled cups, set overnight and served cold.', 6),
  ('cookies', 'Cookies', 'Jars and bags of butter cookies, from nastar to cheese sticks.', 7)
ON CONFLICT (id) DO UPDATE SET
  label = EXCLUDED.label,
  blurb = EXCLUDED.blurb,
  sort_order = EXCLUDED.sort_order;

INSERT INTO public.menu_items (id, category_id, name, price, discount, size, blurb, ingredients, allergens, tip, is_available, sort_order) VALUES
  ('chicken-meatball-bread', 'breads', 'Chicken Meatball Bread', 12000, 0, '1 pc, about 90 g', 'A pillow of milk bread hugging juicy chicken meatballs, brushed with a sweet and savoury tomato glaze.', ARRAY['Bread flour', 'Chicken meatballs', 'Tomato glaze', 'Milk', 'Butter', 'Yeast']::text[], ARRAY['Wheat (gluten)', 'Milk', 'Soy']::text[], 'Warm it for two minutes in an oven or toaster oven rather than the microwave.', true, 1),
  ('beef-meatball-bread', 'breads', 'Beef Meatball Bread', 14000, 0, '1 pc, about 100 g', 'Plump beef meatballs tucked into a soft bun, with a peppery sauce and a ribbon of mayo on top.', ARRAY['Bread flour', 'Beef meatballs', 'Black pepper sauce', 'Mayonnaise', 'Milk', 'Yeast']::text[], ARRAY['Wheat (gluten)', 'Milk', 'Egg', 'Soy']::text[], 'Good with iced tea at lunch.', true, 2),
  ('beef-floss-bread', 'breads', 'Beef Floss Bread', 12000, 0, '1 pc, about 85 g', 'Our signature: cloud-soft bread, a swipe of mayo and a snowfall of sweet, savoury beef floss.', ARRAY['Bread flour', 'Beef floss (abon sapi)', 'Mayonnaise', 'Milk', 'Butter', 'Yeast']::text[], ARRAY['Wheat (gluten)', 'Milk', 'Egg', 'Soy']::text[], 'Eat it over a plate; the floss is generous and falls off.', true, 3),
  ('spicy-beef-floss-bread', 'breads', 'Spicy Beef Floss Bread', 13000, 15, '1 pc, about 85 g', 'The signature''s bolder sibling, dusted with sambal-kissed floss that tingles all the way down.', ARRAY['Bread flour', 'Spicy beef floss', 'Sambal', 'Mayonnaise', 'Milk', 'Yeast']::text[], ARRAY['Wheat (gluten)', 'Milk', 'Egg', 'Soy']::text[], 'Pair it with something cold and milky to cool the heat.', true, 4),
  ('chocolate-bread', 'breads', 'Chocolate Bread', 10000, 0, '1 pc, about 80 g', 'A tender bun swirled with rich dark chocolate and finished with a drizzle for good measure.', ARRAY['Bread flour', 'Dark chocolate filling', 'Milk', 'Butter', 'Sugar', 'Yeast']::text[], ARRAY['Wheat (gluten)', 'Milk']::text[], 'Dunk it in hot coffee or milk.', true, 5),
  ('cheese-bread', 'breads', 'Cheese Bread', 12000, 0, '1 pc, about 85 g', 'Golden and buttery, with a melty cheddar and cream cheese heart under a crown of grated cheese.', ARRAY['Bread flour', 'Cheddar', 'Cream cheese', 'Butter', 'Milk', 'Yeast']::text[], ARRAY['Wheat (gluten)', 'Milk']::text[], 'Reheat briefly so the top turns crisp.', true, 6),
  ('molten-choco-bun', 'breads', 'Molten Choco Bun', 16000, 0, '1 pc, about 95 g', 'Crack the crisp top and a pocket of warm, melted chocolate flows out.', ARRAY['Bread flour', 'Dark chocolate', 'Butter', 'Milk', 'Sugar', 'Yeast']::text[], ARRAY['Wheat (gluten)', 'Milk', 'Egg']::text[], 'Warm it for 30 seconds, then let it rest a minute. The centre is hot.', true, 7),
  ('garlic-cheese-bomb', 'breads', 'Garlic Cheese Bomb', 15000, 0, '1 pc, about 110 g', 'A round roll glazed in garlic butter, hiding molten mozzarella and cream cheese at its centre.', ARRAY['Bread flour', 'Mozzarella', 'Cream cheese', 'Garlic', 'Butter', 'Parsley', 'Yeast']::text[], ARRAY['Wheat (gluten)', 'Milk']::text[], 'Tear it open while warm to see the cheese pull.', true, 8),
  ('wholesome-beef-sandwich', 'breads', 'Wholesome Beef Sandwich', 24000, 0, '1 sandwich, about 170 g', 'Wholemeal bread stacked with smoked beef, egg, crisp lettuce, tomato and cheese: lunch in one hand.', ARRAY['Whole wheat bread', 'Smoked beef slices', 'Egg', 'Lettuce', 'Tomato', 'Cheese slice', 'Mayonnaise']::text[], ARRAY['Wheat (gluten)', 'Egg', 'Milk', 'Soy']::text[], 'Best the same day. Keep it cool if you are taking it for lunch.', true, 9),
  ('beef-donut', 'donuts', 'Beef Donut', 14000, 0, '1 pc, about 100 g', 'A savoury donut packed with tender shredded beef in a gently sweet soy and pepper sauce.', ARRAY['Wheat flour', 'Shredded beef', 'Soy sauce', 'Black pepper', 'Onion', 'Milk', 'Yeast']::text[], ARRAY['Wheat (gluten)', 'Milk', 'Egg', 'Soy']::text[], 'Eat it warm; the filling is best soft.', true, 10),
  ('chicken-donut', 'donuts', 'Chicken Donut', 13000, 0, '1 pc, about 95 g', 'Fluffy and savoury, filled with chicken, spring onion and a whisper of white pepper cream.', ARRAY['Wheat flour', 'Chicken', 'Spring onion', 'White pepper', 'Milk', 'Egg', 'Yeast']::text[], ARRAY['Wheat (gluten)', 'Milk', 'Egg']::text[], 'A good small lunch with a cup of tea.', true, 11),
  ('classic-chocolate-glaze', 'donuts', 'Classic Chocolate Glaze', 9000, 20, '1 pc, about 60 g', 'The one everybody knows: a ring donut dipped in glossy dark chocolate.', ARRAY['Wheat flour', 'Dark chocolate glaze', 'Milk', 'Egg', 'Sugar', 'Yeast']::text[], ARRAY['Wheat (gluten)', 'Milk', 'Egg']::text[], 'The glaze sets in about ten minutes, so grab it fresh.', true, 12),
  ('golden-cheese-glaze', 'donuts', 'Golden Cheese Glaze', 10000, 0, '1 pc, about 62 g', 'A sweet cheddar glaze and a dusting of grated cheese make this ring donut salty-sweet.', ARRAY['Wheat flour', 'Cheddar glaze', 'Grated cheese', 'Milk', 'Egg', 'Yeast']::text[], ARRAY['Wheat (gluten)', 'Milk', 'Egg']::text[], 'Sweet and salty, so it goes well with black coffee.', true, 13),
  ('berry-pink-glaze', 'donuts', 'Berry Pink Glaze', 10000, 0, '1 pc, about 60 g', 'A blush-pink strawberry glaze and a scatter of sprinkles, because some days deserve it.', ARRAY['Wheat flour', 'Strawberry glaze', 'Sprinkles', 'Milk', 'Egg', 'Yeast']::text[], ARRAY['Wheat (gluten)', 'Milk', 'Egg']::text[], 'A favourite for birthday boxes.', true, 14),
  ('milky-cheese-strip', 'donuts', 'Milky Cheese Strip', 12000, 0, '1 pc, about 70 g', 'A long, soft donut striped with milky glaze and ribbons of cheese.', ARRAY['Wheat flour', 'Milk glaze', 'Cheese', 'Egg', 'Butter', 'Yeast']::text[], ARRAY['Wheat (gluten)', 'Milk', 'Egg']::text[], 'Great with a cold glass of milk.', true, 15),
  ('chocolate-cream-finger', 'donuts', 'Chocolate Cream Finger', 13000, 0, '1 pc, about 80 g', 'A finger-shaped donut piped full of chocolate cream and crowned with smooth ganache.', ARRAY['Wheat flour', 'Chocolate cream', 'Chocolate ganache', 'Milk', 'Egg', 'Yeast']::text[], ARRAY['Wheat (gluten)', 'Milk', 'Egg']::text[], 'Keep it upright in the box so the cream stays put.', true, 16),
  ('sweet-knot-donut', 'donuts', 'Sweet Knot Donut', 11000, 0, '1 pc, about 65 g', 'Hand-twisted into a knot, chewy in the middle, brushed with vanilla sugar glaze.', ARRAY['Wheat flour', 'Vanilla sugar glaze', 'Butter', 'Milk', 'Egg', 'Yeast']::text[], ARRAY['Wheat (gluten)', 'Milk', 'Egg']::text[], 'Pull the knot apart in strands, slowly.', true, 17),
  ('royal-chocolate-banana-bun', 'donuts', 'Royal Chocolate-Banana Bun', 15000, 0, '1 pc, about 100 g', 'Banana cream inside, dark chocolate and banana pieces on top: a friendly match.', ARRAY['Wheat flour', 'Banana cream', 'Banana', 'Dark chocolate', 'Milk', 'Egg', 'Yeast']::text[], ARRAY['Wheat (gluten)', 'Milk', 'Egg']::text[], 'Best the same day, while the banana is fresh.', true, 18),
  ('cheese-roll-cake', 'chiffon', 'Cheese Roll Cake', 62000, 0, 'Whole roll, about 22 cm', 'Pillowy sponge rolled around cream cheese and finished with a snow of grated cheese.', ARRAY['Eggs', 'Cake flour', 'Cream cheese', 'Butter', 'Sugar', 'Grated cheese']::text[], ARRAY['Wheat (gluten)', 'Egg', 'Milk']::text[], 'Slice with a warm knife for clean edges.', true, 19),
  ('chocolate-roll-cake', 'chiffon', 'Chocolate Roll Cake', 60000, 0, 'Whole roll, about 22 cm', 'Cocoa sponge spiralled around soft chocolate cream, rolled up like a present.', ARRAY['Eggs', 'Cake flour', 'Cocoa', 'Whipping cream', 'Dark chocolate', 'Sugar']::text[], ARRAY['Wheat (gluten)', 'Egg', 'Milk']::text[], 'Chill for 20 minutes before slicing.', true, 20),
  ('pandan-roll-cake', 'chiffon', 'Pandan Roll Cake', 64000, 15, 'Whole roll, about 22 cm', 'Green with fragrant pandan and swirled with coconut milk cream, like an Indonesian afternoon.', ARRAY['Eggs', 'Cake flour', 'Pandan', 'Coconut milk', 'Whipping cream', 'Sugar']::text[], ARRAY['Wheat (gluten)', 'Egg', 'Milk']::text[], 'Serve it cool alongside hot tea.', true, 21),
  ('chiffon-with-chocolate-chips', 'chiffon', 'Chiffon with Chocolate Chips', 72000, 0, 'Whole cake, 18 cm', 'A tall, cloud-light chiffon dotted with chocolate chips.', ARRAY['Eggs', 'Cake flour', 'Vegetable oil', 'Chocolate chips', 'Milk', 'Sugar']::text[], ARRAY['Wheat (gluten)', 'Egg', 'Milk']::text[], 'Tear it by hand; a knife squashes the crumb.', true, 22),
  ('chiffon-with-butter-cheese', 'chiffon', 'Chiffon with Butter Cheese', 78000, 0, 'Whole cake, 18 cm', 'Airy chiffon wearing a coat of butter cream and a drift of shredded cheese.', ARRAY['Eggs', 'Cake flour', 'Butter cream', 'Cheddar', 'Vegetable oil', 'Sugar']::text[], ARRAY['Wheat (gluten)', 'Egg', 'Milk']::text[], 'Good for the 4 pm tea break.', true, 23),
  ('chocolate-muffin', 'chiffon', 'Chocolate Muffin', 14000, 0, '1 muffin, about 85 g', 'A moist cocoa muffin with chocolate chips melting through every bite.', ARRAY['Cake flour', 'Cocoa', 'Chocolate chips', 'Eggs', 'Butter', 'Milk', 'Sugar']::text[], ARRAY['Wheat (gluten)', 'Egg', 'Milk']::text[], 'Warm it for ten seconds to soften the chips.', true, 24),
  ('golden-cheddar-muffin', 'chiffon', 'Golden Cheddar Muffin', 16000, 0, '1 muffin, about 90 g', 'Savoury meets sweet: cheddar folded through the batter and melted over the top.', ARRAY['Cake flour', 'Cheddar', 'Eggs', 'Butter', 'Milk', 'Sugar', 'Baking powder']::text[], ARRAY['Wheat (gluten)', 'Egg', 'Milk']::text[], 'Split and butter it while warm.', true, 25),
  ('royal-cherry-truffle', 'cakes', 'Royal Cherry Truffle', 225000, 0, 'Whole cake, 16 cm, serves 6 to 8', 'Chocolate sponge, silky truffle cream and dark cherries, stacked like a small crown.', ARRAY['Chocolate sponge', 'Truffle cream', 'Cherries', 'Dark chocolate', 'Whipping cream', 'Eggs']::text[], ARRAY['Wheat (gluten)', 'Egg', 'Milk']::text[], 'Take it out of the fridge 15 minutes before serving.', true, 26),
  ('sweetheart-chocolate-torte', 'cakes', 'Sweetheart Chocolate Torte', 215000, 0, 'Whole heart-shaped cake, 16 cm, serves 6 to 8', 'A heart-shaped torte of deep dark chocolate under a mirror of glossy ganache.', ARRAY['Dark chocolate', 'Butter', 'Eggs', 'Almond flour', 'Cream', 'Sugar']::text[], ARRAY['Egg', 'Milk', 'Tree nuts (almond)']::text[], 'A good one for anniversaries; cut it with a hot, dry knife.', true, 27),
  ('sunny-lemon-cream', 'cakes', 'Sunny Lemon Cream', 185000, 0, 'Whole cake, 16 cm, serves 6 to 8', 'Vanilla sponge brightened with tangy lemon curd and clouds of whipped cream.', ARRAY['Vanilla sponge', 'Lemon curd', 'Whipping cream', 'Eggs', 'Lemon zest', 'Sugar']::text[], ARRAY['Wheat (gluten)', 'Egg', 'Milk']::text[], 'Brightest when served well chilled.', true, 28),
  ('velvet-cocoa-tiramisu', 'cakes', 'Velvet Cocoa Tiramisu', 195000, 0, 'Whole cake, 16 cm, serves 6 to 8', 'Coffee-soaked sponge, mascarpone cream and a velvet dusting of cocoa.', ARRAY['Sponge fingers', 'Mascarpone', 'Espresso', 'Cocoa', 'Eggs', 'Sugar']::text[], ARRAY['Wheat (gluten)', 'Egg', 'Milk']::text[], 'Made with coffee only, no alcohol. Best after a night in the fridge.', true, 29),
  ('berry-almond-cheesecake', 'cakes', 'Berry Almond Cheesecake', 235000, 0, 'Whole cake, 16 cm, serves 6 to 8', 'Creamy baked cheesecake on a toasty almond base, topped with a tumble of berries.', ARRAY['Cream cheese', 'Almond flour', 'Mixed berries', 'Butter', 'Eggs', 'Sugar']::text[], ARRAY['Egg', 'Milk', 'Tree nuts (almond)']::text[], 'Slice with a hot, wiped knife for neat edges.', true, 30),
  ('mandarin-cream-torte', 'cakes', 'Mandarin Cream Torte', 195000, 0, 'Whole cake, 16 cm, serves 6 to 8', 'Soft sponge layered with orange cream and sweet mandarin segments.', ARRAY['Sponge', 'Mandarin oranges', 'Orange cream', 'Whipping cream', 'Eggs', 'Sugar']::text[], ARRAY['Wheat (gluten)', 'Egg', 'Milk']::text[], 'Pairs well with a pot of light tea.', true, 31),
  ('rainbow-cake', 'cakes', 'Rainbow Cake', 175000, 0, 'Whole cake, 16 cm, serves 6 to 8', 'Six bright vanilla layers and buttercream. Cut the first slice and watch the table gasp.', ARRAY['Vanilla sponge', 'Buttercream', 'Eggs', 'Milk', 'Sugar', 'Food colouring']::text[], ARRAY['Wheat (gluten)', 'Egg', 'Milk']::text[], 'Cut it at the table so everyone sees the layers.', true, 32),
  ('chicken-pie', 'pastries', 'Chicken Pie', 18000, 0, '1 pie, about 110 g', 'Golden, flaky pastry around a creamy filling of chicken, potato and carrot.', ARRAY['Wheat flour', 'Butter', 'Chicken', 'Potato', 'Carrot', 'Milk', 'Black pepper']::text[], ARRAY['Wheat (gluten)', 'Milk', 'Egg']::text[], 'Reheat in a hot oven for five minutes to bring back the crunch.', true, 33),
  ('cream-puffs', 'pastries', 'Cream Puffs', 32000, 0, 'Box of 4 pcs', 'Four feather-light choux puffs filled with vanilla custard cream.', ARRAY['Wheat flour', 'Butter', 'Eggs', 'Milk', 'Vanilla custard', 'Sugar']::text[], ARRAY['Wheat (gluten)', 'Egg', 'Milk']::text[], 'Eat them within a few hours, as the shell softens.', true, 34),
  ('cheese-danish', 'pastries', 'Cheese Danish', 20000, 20, '1 pc, about 85 g', 'Layers of buttery pastry cradling a sweet cream cheese centre.', ARRAY['Wheat flour', 'Butter', 'Cream cheese', 'Eggs', 'Milk', 'Sugar']::text[], ARRAY['Wheat (gluten)', 'Egg', 'Milk']::text[], 'Lovely warm; a quick trip to the oven works.', true, 35),
  ('chocolate-danish', 'pastries', 'Chocolate Danish', 20000, 0, '1 pc, about 85 g', 'Flaky, golden layers swirled with chocolate custard and a drizzle on top.', ARRAY['Wheat flour', 'Butter', 'Dark chocolate', 'Custard', 'Eggs', 'Milk']::text[], ARRAY['Wheat (gluten)', 'Egg', 'Milk']::text[], 'Pair it with a flat white.', true, 36),
  ('banana-bolen-box-8-pcs', 'pastries', 'Banana Bolen (Box: 8 pcs)', 68000, 0, 'Box of 8 pcs', 'Paper-thin pastry folded around ripe banana and a touch of cheese, in the West Java bolen tradition.', ARRAY['Wheat flour', 'Butter', 'Banana', 'Cheese', 'Sugar', 'Eggs']::text[], ARRAY['Wheat (gluten)', 'Egg', 'Milk']::text[], 'Reheat in a pan or oven so the layers crisp up.', true, 37),
  ('chocolate-croissant', 'pastries', 'Chocolate Croissant', 22000, 0, '1 pc, about 80 g', 'Many buttery layers wrapped around bars of dark chocolate.', ARRAY['Wheat flour', 'Butter', 'Dark chocolate', 'Milk', 'Sugar', 'Yeast']::text[], ARRAY['Wheat (gluten)', 'Milk']::text[], 'Warm for three minutes so the chocolate turns glossy.', true, 38),
  ('cheese-croissant', 'pastries', 'Cheese Croissant', 21000, 0, '1 pc, about 80 g', 'A buttery, shattering croissant folded around melted cheddar.', ARRAY['Wheat flour', 'Butter', 'Cheddar', 'Milk', 'Sugar', 'Yeast']::text[], ARRAY['Wheat (gluten)', 'Milk']::text[], 'Eat it within a few hours, or crisp it in a hot oven.', true, 39),
  ('apple-pie', 'pastries', 'Apple Pie', 22000, 0, '1 hand pie, about 120 g', 'Cinnamon-spiced apples cooked down in brown sugar, tucked inside a buttery crust.', ARRAY['Wheat flour', 'Butter', 'Apples', 'Brown sugar', 'Cinnamon', 'Lemon juice']::text[], ARRAY['Wheat (gluten)', 'Milk']::text[], 'Excellent warm with a spoon of vanilla ice cream.', true, 40),
  ('chocolate-pudding', 'puddings', 'Chocolate Pudding', 13000, 0, '1 cup, 150 ml', 'Silky cocoa pudding in a cup, with a pour of vanilla sauce.', ARRAY['Milk', 'Cocoa', 'Sugar', 'Gelatin', 'Vanilla sauce']::text[], ARRAY['Milk']::text[], 'Serve cold. Keep refrigerated and finish within two days.', true, 41),
  ('cheese-pudding', 'puddings', 'Cheese Pudding', 14000, 0, '1 cup, 150 ml', 'Creamy, lightly salted and smooth as silk: a pudding for cheese lovers.', ARRAY['Milk', 'Cheddar', 'Cream', 'Sugar', 'Gelatin']::text[], ARRAY['Milk']::text[], 'Delicious with a spoon of sweet milk poured over.', true, 42),
  ('coconut-pandan-pudding', 'puddings', 'Coconut Pandan Pudding', 14000, 15, '1 cup, 150 ml', 'Two layers, fragrant pandan and creamy coconut, set to a gentle wobble.', ARRAY['Coconut milk', 'Pandan', 'Sugar', 'Agar', 'Milk']::text[], ARRAY['Milk']::text[], 'Chill it well; the layers set best overnight.', true, 43),
  ('orange-pudding', 'puddings', 'Orange Pudding', 13000, 0, '1 cup, 150 ml', 'Bright, juicy and clean on the finish: a little sunshine in a cup.', ARRAY['Orange juice', 'Orange zest', 'Sugar', 'Agar', 'Milk']::text[], ARRAY['Milk']::text[], 'A light end to a heavy lunch.', true, 44),
  ('strawberry-pudding', 'puddings', 'Strawberry Pudding', 15000, 0, '1 cup, 150 ml', 'Pink, milky and topped with a spoonful of strawberry sauce.', ARRAY['Milk', 'Strawberries', 'Sugar', 'Gelatin', 'Cream']::text[], ARRAY['Milk']::text[], 'Stir a little sauce through every bite.', true, 45),
  ('choco-heart', 'cookies', 'Choco Heart', 48000, 0, 'Jar, about 200 g', 'Heart-shaped chocolate cookies, crisp at the edge and fudgy in the middle.', ARRAY['Wheat flour', 'Butter', 'Cocoa', 'Chocolate chips', 'Sugar', 'Eggs']::text[], ARRAY['Wheat (gluten)', 'Egg', 'Milk']::text[], 'A sweet little gift in a jar.', true, 46),
  ('winter-butter-bites', 'cookies', 'Winter Butter Bites', 45000, 0, 'Bag, about 180 g', 'Little butter cookies in a coat of powdered sugar that dissolve on the tongue.', ARRAY['Wheat flour', 'Butter', 'Powdered sugar', 'Almond meal', 'Vanilla']::text[], ARRAY['Wheat (gluten)', 'Milk', 'Tree nuts (almond)']::text[], 'Handle them gently; they crumble by design.', true, 47),
  ('nastar', 'cookies', 'Nastar', 135000, 0, 'Jar, about 500 g (about 30 pcs)', 'Buttery little tarts filled with pineapple jam, a Lebaran favourite we bake all year.', ARRAY['Wheat flour', 'Butter', 'Pineapple jam', 'Egg yolk', 'Powdered sugar', 'Cloves']::text[], ARRAY['Wheat (gluten)', 'Egg', 'Milk']::text[], 'Keeps for three weeks in a sealed jar.', true, 48),
  ('bagelen-cookies', 'cookies', 'Bagelen Cookies', 38000, 0, 'Bag, about 200 g', 'Thin, crisp, twice-baked bread slices with butter and sugar, a Dutch-era snack Indonesia kept.', ARRAY['Bread flour', 'Butter', 'Sugar', 'Milk powder', 'Vanilla']::text[], ARRAY['Wheat (gluten)', 'Milk']::text[], 'The best partner for a late afternoon coffee.', true, 49),
  ('cheese-sticks', 'cookies', 'Cheese Sticks', 52000, 0, 'Jar, about 250 g', 'Crumbly, buttery cheddar sticks with a savoury bite.', ARRAY['Wheat flour', 'Cheddar', 'Butter', 'Egg yolk', 'Parmesan']::text[], ARRAY['Wheat (gluten)', 'Egg', 'Milk']::text[], 'Great with soup or as a party snack.', true, 50),
  ('peanut-butter-cookies', 'cookies', 'Peanut Butter Cookies', 42000, 10, 'Jar, about 200 g', 'Chewy-centred cookies made with roasted peanut butter and crushed peanuts.', ARRAY['Wheat flour', 'Peanut butter', 'Peanuts', 'Butter', 'Brown sugar', 'Eggs']::text[], ARRAY['Wheat (gluten)', 'Egg', 'Milk', 'Peanuts']::text[], 'Contains peanuts; please keep them away from allergic guests.', true, 51),
  ('cranberry-cornflakes-cookies', 'cookies', 'Cranberry Cornflakes Cookies', 50000, 0, 'Jar, about 220 g', 'Crunchy cornflake cookies studded with sweet-tart cranberries.', ARRAY['Wheat flour', 'Cornflakes', 'Dried cranberries', 'Butter', 'Sugar', 'Eggs']::text[], ARRAY['Wheat (gluten)', 'Egg', 'Milk']::text[], 'Tart and crunchy, so it pairs with unsweetened tea.', true, 52)
ON CONFLICT (id) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  price = EXCLUDED.price,
  discount = EXCLUDED.discount,
  size = EXCLUDED.size,
  blurb = EXCLUDED.blurb,
  ingredients = EXCLUDED.ingredients,
  allergens = EXCLUDED.allergens,
  tip = EXCLUDED.tip,
  is_available = EXCLUDED.is_available,
  sort_order = EXCLUDED.sort_order;

INSERT INTO public.catering_packages (id, name, price, pieces, serves, items, is_available, sort_order) VALUES
  ('A', 'Small Gathering', 260000, 24, '10 to 12 guests', '[{"n":8,"label":"Cheese Bread"},{"n":8,"label":"Chicken Meatball Bread"},{"n":8,"label":"Classic Chocolate Glaze donuts"}]'::jsonb, true, 1),
  ('B', 'Office & Party', 590000, 48, '20 to 24 guests', '[{"n":12,"label":"Beef Floss Bread"},{"n":12,"label":"Cheese Bread"},{"n":12,"label":"Assorted donuts"},{"n":12,"label":"Chocolate Danish"}]'::jsonb, true, 2),
  ('C', 'Grand Celebration', 1200000, 96, '40 to 50 guests', '[{"n":16,"label":"Chicken Meatball Bread"},{"n":16,"label":"Beef Floss Bread"},{"n":24,"label":"Assorted donuts"},{"n":16,"label":"Cheese Danish"},{"n":12,"label":"Chicken Pie"},{"n":12,"label":"Chocolate Muffin"}]'::jsonb, true, 3)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  price = EXCLUDED.price,
  pieces = EXCLUDED.pieces,
  serves = EXCLUDED.serves,
  items = EXCLUDED.items,
  is_available = EXCLUDED.is_available,
  sort_order = EXCLUDED.sort_order;
