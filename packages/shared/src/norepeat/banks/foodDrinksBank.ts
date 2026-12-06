import { NoRepeatPrompt } from '../../types/norepeat.types.js';
import { buildNoRepeatPrompt as p } from './bankBuilder.js';

export const FOOD_DRINKS_BANK: NoRepeatPrompt[] = [
  p(
    'food-01',
    'FOOD_DRINKS',
    'Give me a red fruit.',
    ['Apple', 'Strawberry', 'Watermelon', 'Cherry'],
    ['Raspberry', 'Tomato', 'Pomegranate', 'Cranberry', 'Red Grape|Grapes', 'Dragon Fruit|Dragonfruit'],
    ['Lychee', 'Rambutan', 'Guava', 'Plum', 'Blood Orange', 'Red Currant', 'Goji Berry', 'Rose Apple|Tambis', 'Acerola', 'Persimmon', 'Rhubarb']
  ),
  p(
    'food-02',
    'FOOD_DRINKS',
    'Name a famous Filipino dish.',
    ['Adobo', 'Sinigang', 'Lechon', 'Sisig', 'Kare-Kare|Kare Kare', 'Lumpia'],
    ['Pancit', 'Tinola', 'Bulalo', 'Caldereta|Kaldereta', 'Menudo', 'Afritada', 'Bicol Express', 'Dinuguan', 'Laing', 'Pinakbet', 'Bistek', 'Tapsilog', 'Longganisa', 'Tocino', 'Pares', 'Arroz Caldo', 'Batchoy'],
    ['Mechado', 'Pochero', 'Inasal|Chicken Inasal', 'Crispy Pata', 'Kansi', 'Humba', 'Balbacua', 'Nilaga', 'Paksiw', 'Ginataang Manok', 'Tortang Talong', 'Kinilaw', 'Kilawin', 'Bopis', 'Igado', 'Papaitan', 'Dinakdakan', 'Embutido', 'Morcon', 'Rellenong Bangus', 'Palabok']
  ),
  p(
    'food-03',
    'FOOD_DRINKS',
    'Give me a popular fast food chain.',
    ['Jollibee', 'McDonalds|McDonald|McDo', 'KFC', 'Burger King', 'Wendy|Wendys'],
    ['Chowking', 'Mang Inasal', 'Greenwich', 'Subway', 'Pizza Hut', 'Dominos|Domino', 'Taco Bell', 'Popeyes', 'Shakey|Shakeys', 'Starbucks'],
    ['Chick-fil-A|Chickfila', 'In-N-Out|In N Out', 'Five Guys', 'Panda Express', 'Army Navy', 'BonChon', 'Tokyo Tokyo', 'Maxs|Max', 'Andoks|Andok', 'Chooks-to-Go|Chooks', 'Dunkin|Dunkin Donuts', 'Krispy Kreme', 'Dairy Queen|DQ', 'Kenny Rogers', 'Yellow Cab', 'S&R', 'Little Caesars', 'Arbys', 'Sonic', 'Chipotle']
  ),
  p(
    'food-04',
    'FOOD_DRINKS',
    'Name a pizza topping.',
    ['Pepperoni', 'Cheese|Mozzarella', 'Mushroom|Mushrooms', 'Pineapple', 'Ham'],
    ['Bacon', 'Sausage', 'Onion|Onions', 'Bell Pepper|Peppers', 'Olives|Black Olives', 'Chicken', 'Beef', 'Spinach', 'Tomato|Tomatoes', 'Garlic'],
    ['Jalapeno|Jalapenos', 'Anchovies', 'Basil', 'Corn', 'Tuna', 'Shrimp', 'Salami', 'Prosciutto', 'Arugula', 'Parmesan', 'Cheddar', 'Ricotta', 'Pesto', 'BBQ Chicken', 'Artichoke', 'Capers']
  ),
  p(
    'food-05',
    'FOOD_DRINKS',
    'Give me a yellow fruit.',
    ['Banana', 'Mango', 'Lemon', 'Pineapple'],
    ['Corn', 'Papaya', 'Starfruit|Balimbing', 'Melon|Cantaloupe', 'Pear', 'Durian', 'Jackfruit|Langka'],
    ['Passion Fruit|Passionfruit', 'Pomelo', 'Quince', 'Plantain|Saba', 'Yellow Peach|Peach', 'Loquat', 'Yuzu', 'Marang', 'Calamansi', 'Apricot']
  ),
  p(
    'food-06',
    'FOOD_DRINKS',
    'Name a common ice cream flavor.',
    ['Chocolate', 'Vanilla', 'Strawberry', 'Cookies and Cream|Cookies n Cream', 'Ube'],
    ['Mango', 'Matcha|Green Tea', 'Rocky Road', 'Mint Chocolate Chip|Mint', 'Cheese', 'Coffee', 'Caramel', 'Pistachio', 'Buko Pandan', 'Avocado'],
    ['Double Dutch', 'Butter Pecan', 'Bubblegum', 'Taro', 'Salted Caramel', 'Neapolitan', 'Tiramisu', 'Rum Raisin', 'Lemon', 'Hazelnut', 'Cotton Candy', 'Black Sesame', 'Mocha', 'Queso', 'Durian', 'Langka']
  ),
  p(
    'food-07',
    'FOOD_DRINKS',
    'Give me a type of pasta or noodle.',
    ['Spaghetti', 'Ramen', 'Macaroni', 'Lasagna', 'Penne'],
    ['Fettuccine', 'Carbonara', 'Udon', 'Soba', 'Pancit Canton|Canton', 'Bihon', 'Sotanghon', 'Linguine', 'Ravioli', 'Rigatoni', 'Fusilli'],
    ['Tagliatelle', 'Gnocchi', 'Orzo', 'Tortellini', 'Angel Hair|Capellini', 'Farfalle', 'Pappardelle', 'Pho', 'Pad Thai', 'Laksa', 'Miki', 'Misua', 'Vermicelli', 'Ziti', 'Cavatappi', 'Orecchiette']
  ),
  p(
    'food-08',
    'FOOD_DRINKS',
    'Name a cold drink or beverage.',
    ['Water', 'Coke|Coca-Cola|Coca Cola', 'Sprite', 'Iced Tea', 'Milk Tea|Boba'],
    ['Orange Juice|Juice', 'Lemonade', 'Pepsi', 'Mountain Dew', 'Royal', 'Iced Coffee', 'Milkshake', 'Smoothie', 'Root Beer', 'Gatorade', 'Buko Juice', 'Calamansi Juice'],
    ['Sago Gulaman|Samalamig', 'Sarsi', '7Up|Seven Up', 'Fanta', 'Dr Pepper', 'Ginger Ale', 'Tonic Water', 'Sparkling Water', 'Kombucha', 'Lassi', 'Horchata', 'Frappe', 'Matcha Latte', 'Melon Juice', 'Pineapple Juice', 'Yakult', 'Choco Milk|Milo']
  ),
  p(
    'food-09',
    'FOOD_DRINKS',
    'Give me a Filipino dessert or merienda.',
    ['Halo-Halo|Halo Halo', 'Leche Flan', 'Turon', 'Banana Cue|Bananacue', 'Taho'],
    ['Bibingka', 'Puto', 'Biko', 'Kutsinta', 'Cassava Cake', 'Buko Pandan', 'Buko Pie', 'Suman', 'Palitaw', 'Maja Blanca', 'Pichi-Pichi|Pichi Pichi', 'Champorado', 'Ube Halaya', 'Ensaymada'],
    ['Sapin-Sapin|Sapin Sapin', 'Espasol', 'Kalamay', 'Ginataang Bilo-Bilo|Bilo Bilo', 'Mais Con Yelo', 'Saba Con Yelo', 'Brazo de Mercedes', 'Sans Rival', 'Silvanas', 'Pastillas', 'Polvoron', 'Yema', 'Camote Cue', 'Maruya', 'Carioca', 'Tupig', 'Piaya', 'Hopia', 'Pandesal']
  ),
  p(
    'food-10',
    'FOOD_DRINKS',
    'Name a green vegetable.',
    ['Broccoli', 'Spinach', 'Lettuce', 'Cabbage', 'Cucumber'],
    ['Kangkong|Water Spinach', 'Malunggay|Moringa', 'Ampalaya|Bitter Melon', 'Okra', 'Sitaw|String Beans', 'Green Beans', 'Peas|Green Peas', 'Celery', 'Asparagus', 'Zucchini', 'Pechay|Bok Choy'],
    ['Kale', 'Arugula', 'Brussels Sprouts', 'Artichoke', 'Leek', 'Chayote|Sayote', 'Patola', 'Upo', 'Alugbati', 'Saluyot', 'Mustasa', 'Green Bell Pepper', 'Jalapeno', 'Edamame', 'Scallion|Green Onion', 'Parsley', 'Cilantro']
  ),
  p(
    'food-11',
    'FOOD_DRINKS',
    'Give me a popular breakfast food.',
    ['Egg|Eggs', 'Bacon', 'Pancake|Pancakes', 'Toast|Bread', 'Cereal'],
    ['Waffle|Waffles', 'Oatmeal', 'Sausage', 'Ham', 'Pandesal', 'Tapsilog', 'Tocilog', 'Longsilog', 'Hotdog', 'Omelette|Omelet', 'French Toast', 'Hash Brown|Hash Browns'],
    ['Bagel', 'Croissant', 'Muffin', 'Yogurt', 'Granola', 'Champorado', 'Lugaw', 'Arroz Caldo', 'Corned Beef', 'Sardines', 'Tuyo', 'Daing', 'Spam', 'Burrito', 'Crepe', 'Porridge', 'Grits', 'Avocado Toast']
  ),
  p(
    'food-12',
    'FOOD_DRINKS',
    'Name a type of bread or pastry.',
    ['Pandesal', 'Croissant', 'Donut|Doughnut', 'Baguette', 'Sandwich Bread|Loaf Bread|White Bread'],
    ['Bagel', 'Brioche', 'Sourdough', 'Ensaymada', 'Muffin', 'Cinnamon Roll', 'Pretzel', 'Pita', 'Naan', 'Tortilla', 'Focaccia', 'Ciabatta', 'Garlic Bread', 'Monay'],
    ['Pan de Coco', 'Spanish Bread', 'Kalihim', 'Kababayan', 'Putok', 'Hopia', 'Empanada', 'Eclair', 'Danish', 'Scone', 'Biscuit', 'Rye Bread', 'Whole Wheat', 'Challah', 'Lavash', 'Roti', 'Chapati', 'Bao|Siopao', 'Cornbread']
  ),
  p(
    'food-13',
    'FOOD_DRINKS',
    'Give me a Japanese food or dish.',
    ['Sushi', 'Ramen', 'Tempura', 'Sashimi', 'Takoyaki'],
    ['Udon', 'Katsu|Tonkatsu', 'Gyoza', 'Teriyaki', 'Onigiri', 'Miso Soup', 'Katsudon', 'Gyudon', 'Yakitori', 'Matcha', 'Mochi', 'Curry|Japanese Curry'],
    ['Okonomiyaki', 'Soba', 'Yakisoba', 'Sukiyaki', 'Shabu-Shabu|Shabu Shabu', 'Tamagoyaki', 'Unagi', 'Edamame', 'Natto', 'Karaage', 'Omurice', 'Taiyaki', 'Dorayaki', 'Dango', 'Bento', 'Chawanmushi', 'Oden']
  ),
  p(
    'food-14',
    'FOOD_DRINKS',
    'Name a type of cheese.',
    ['Cheddar', 'Mozzarella', 'Parmesan', 'Cream Cheese'],
    ['Swiss', 'Gouda', 'Brie', 'Feta', 'Blue Cheese', 'American|American Cheese', 'Ricotta', 'Provolone', 'Monterey Jack'],
    ['Camembert', 'Gruyere', 'Gorgonzola', 'Roquefort', 'Manchego', 'Mascarpone', 'Halloumi', 'Paneer', 'Kesong Puti', 'Queso de Bola|Edam', 'Cotija', 'Pecorino', 'Havarti', 'Colby', 'Muenster', 'Stilton', 'Burrata']
  ),
  p(
    'food-15',
    'FOOD_DRINKS',
    'Give me a type of coffee drink.',
    ['Espresso', 'Latte|Cafe Latte', 'Cappuccino', 'Americano', 'Mocha'],
    ['Macchiato', 'Iced Coffee', 'Cold Brew', 'Frappuccino|Frappe', 'Flat White', 'Caramel Macchiato', '3-in-1|Instant Coffee', 'Barako|Kapeng Barako'],
    ['Cortado', 'Affogato', 'Ristretto', 'Lungo', 'Irish Coffee', 'Vietnamese Coffee', 'Turkish Coffee', 'Matcha Espresso', 'Dalgona', 'Piccolo', 'Pour Over', 'Breve', 'Red Eye', 'Dirty Chai']
  ),
  p(
    'food-16',
    'FOOD_DRINKS',
    'Name a condiment or sauce.',
    ['Ketchup', 'Soy Sauce|Toyo', 'Mayonnaise|Mayo', 'Mustard', 'Vinegar|Suka'],
    ['Hot Sauce', 'BBQ Sauce|Barbecue Sauce', 'Gravy', 'Ranch', 'Teriyaki Sauce', 'Sriracha', 'Oyster Sauce', 'Fish Sauce|Patis', 'Sweet Chili', 'Honey Mustard', 'Salsa'],
    ['Worcestershire', 'Tabasco', 'Bagoong', 'Mang Tomas|Lechon Sauce', 'Banana Ketchup', 'Pesto', 'Tartar Sauce', 'Thousand Island', 'Hoisin', 'Wasabi', 'Aioli', 'Chili Oil', 'Guacamole', 'Hummus', 'Tahini', 'Tzatziki', 'Chimichurri', 'Alfredo', 'Marinara']
  ),
  p(
    'food-17',
    'FOOD_DRINKS',
    'Give me a popular chocolate or candy brand.',
    ['KitKat|Kit Kat', 'Snickers', 'M&Ms|M&M|MMs', 'Hersheys|Hershey', 'Toblerone', 'Cadbury'],
    ['Twix', 'Mars', 'Ferrero Rocher|Ferrero', 'Reeses|Reese', 'Skittles', 'Haribo', 'Mentos', 'Goya', 'Cloud 9', 'Flat Tops', 'Choc Nut|Chocnut', 'Milky Way', 'Lindt'],
    ['Butterfinger', '3 Musketeers', 'Starburst', 'Jolly Rancher', 'Sour Patch Kids', 'Nerds', 'Airheads', 'Trolli', 'Kinder', 'Ritter Sport', 'Ghirardelli', 'Godiva', 'Maltesers', 'Bounty', 'Crunch', 'Baby Ruth', 'Hany', 'Curly Tops', 'Nips', 'Maxx', 'Snow Bear', 'Chupa Chups', 'Tic Tac']
  ),
  p(
    'food-18',
    'FOOD_DRINKS',
    'Name a street food popular in Asia or the Philippines.',
    ['Fishball|Fish Ball', 'Kwek-Kwek|Kwek Kwek', 'Isaw', 'Taho', 'Balut'],
    ['Kikiam', 'Squidball|Squid Ball', 'Betamax', 'Adidas', 'Proben', 'Siomai', 'Takoyaki', 'Tteokbokki', 'Corn Dog|Corndog', 'Shawarma', 'Barbecue|BBQ', 'Banana Cue'],
    ['Tokneneng', 'Calamares', 'Helmet', 'Walkman', 'Tukneneng', 'Sorbetes|Dirty Ice Cream', 'Binatog', 'Banh Mi', 'Satay', 'Pad Thai', 'Jianbing', 'Pani Puri', 'Samosa', 'Churros', 'Hotteok', 'Odeng', 'Bungeoppang', 'Lumpia Shanghai']
  ),
];
