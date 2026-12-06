import { NoRepeatPrompt } from '../../types/norepeat.types.js';
import { buildNoRepeatPrompt as p } from './bankBuilder.js';

export const EVERYDAY_BANK: NoRepeatPrompt[] = [
  p(
    'evd-01',
    'EVERYDAY',
    'Give me something you commonly find in a classroom.',
    ['Blackboard|Whiteboard|Board', 'Chair', 'Desk|Table', 'Pen|Ballpen', 'Notebook', 'Pencil'],
    ['Chalk', 'Marker', 'Eraser', 'Book|Textbook', 'Bag|Backpack', 'Ruler', 'Clock', 'Teacher', 'Student', 'Paper', 'Scissors', 'Electric Fan|Fan', 'Aircon|Air Conditioner'],
    ['Projector', 'Globe', 'Map', 'Sharpener', 'Stapler', 'Folder', 'Crayon|Crayons', 'Glue', 'Tape', 'Highlighter', 'Calculator', 'Trash Can|Trash Bin', 'Broom', 'Floor Wax', 'Duster', 'Podium', 'Bulletin Board', 'Calendar', 'Poster', 'Locker', 'Laptop', 'Uniform', 'ID|ID Card']
  ),
  p(
    'evd-02',
    'EVERYDAY',
    'Name a job or profession that wears a uniform.',
    ['Police|Police Officer|Cop', 'Doctor', 'Nurse', 'Firefighter|Fireman', 'Soldier|Army'],
    ['Pilot', 'Chef', 'Flight Attendant', 'Security Guard|Guard', 'Mailman|Postman', 'Astronaut', 'Judge', 'Dentist', 'Sailor|Navy', 'Waiter|Server', 'Cashier'],
    ['Paramedic|EMT', 'Referee', 'Mechanic', 'Construction Worker', 'Janitor', 'Barista', 'Delivery Rider|Courier', 'Bus Driver', 'Train Conductor', 'Lifeguard', 'Priest', 'Nun', 'Bellhop', 'Concierge', 'Veterinarian|Vet', 'Pharmacist', 'Surgeon', 'Traffic Enforcer|MMDA', 'Coast Guard', 'Park Ranger', 'Zookeeper', 'Steward']
  ),
  p(
    'evd-03',
    'EVERYDAY',
    'Give me something you find in a kitchen.',
    ['Spoon', 'Fork', 'Knife', 'Plate', 'Refrigerator|Fridge', 'Stove'],
    ['Cup|Mug', 'Glass', 'Bowl', 'Pan|Frying Pan', 'Pot', 'Microwave', 'Sink', 'Rice Cooker', 'Oven', 'Blender', 'Cutting Board|Chopping Board', 'Table', 'Kettle', 'Ladle'],
    ['Toaster', 'Air Fryer', 'Coffee Maker', 'Spatula', 'Whisk', 'Grater', 'Peeler', 'Colander|Strainer', 'Tongs', 'Rolling Pin', 'Apron', 'Dish Soap', 'Sponge', 'Towel', 'Napkin', 'Salt', 'Pepper', 'Oil', 'Pitcher', 'Thermos', 'Tupperware', 'Can Opener', 'Corkscrew', 'Mortar and Pestle', 'Wok|Kawali', 'Kaldero', 'Cabinet', 'Dishwasher', 'Freezer', 'Faucet']
  ),
  p(
    'evd-04',
    'EVERYDAY',
    'Name a color.',
    ['Red', 'Blue', 'Green', 'Yellow', 'Black', 'White'],
    ['Purple|Violet', 'Orange', 'Pink', 'Brown', 'Gray|Grey', 'Gold', 'Silver'],
    ['Cyan', 'Magenta', 'Teal', 'Turquoise', 'Indigo', 'Maroon', 'Navy', 'Beige', 'Cream', 'Coral', 'Peach', 'Lavender', 'Mint', 'Olive', 'Lime', 'Crimson', 'Scarlet', 'Burgundy', 'Amber', 'Bronze', 'Ivory', 'Charcoal', 'Khaki', 'Mustard', 'Plum', 'Fuchsia', 'Aqua', 'Emerald', 'Rose', 'Lilac', 'Salmon', 'Tan', 'Ochre', 'Mauve']
  ),
  p(
    'evd-05',
    'EVERYDAY',
    'Give me a part of the human body.',
    ['Head', 'Hand', 'Eye|Eyes', 'Heart', 'Foot|Feet', 'Arm'],
    ['Leg', 'Brain', 'Nose', 'Mouth', 'Ear|Ears', 'Finger|Fingers', 'Hair', 'Neck', 'Shoulder', 'Back', 'Stomach|Belly', 'Knee', 'Teeth|Tooth', 'Tongue', 'Lung|Lungs'],
    ['Elbow', 'Wrist', 'Ankle', 'Toe|Toes', 'Thumb', 'Chin', 'Cheek', 'Forehead', 'Eyebrow', 'Eyelash', 'Lips', 'Jaw', 'Throat', 'Chest', 'Rib|Ribs', 'Spine', 'Hip', 'Waist', 'Thigh', 'Calf', 'Heel', 'Palm', 'Knuckle', 'Nail|Fingernail', 'Skin', 'Liver', 'Kidney', 'Pancreas', 'Spleen', 'Intestine', 'Skeleton', 'Skull', 'Collarbone', 'Pelvis', 'Vein', 'Artery', 'Muscle']
  ),
  p(
    'evd-06',
    'EVERYDAY',
    'Name an item of clothing or footwear.',
    ['Shirt|T-Shirt|Tshirt', 'Pants|Jeans', 'Shoes', 'Shorts', 'Dress'],
    ['Jacket', 'Hoodie', 'Socks', 'Skirt', 'Hat|Cap', 'Sneakers', 'Slippers|Tsinelas', 'Sandals', 'Sweater', 'Coat', 'Suit', 'Tie|Necktie', 'Underwear|Briefs'],
    ['Blouse', 'Polo', 'Cardigan', 'Vest', 'Blazer', 'Tuxedo', 'Gown', 'Pajamas', 'Swimsuit|Bikini', 'Boots', 'Heels', 'Loafers', 'Scarf', 'Gloves', 'Belt', 'Beanie', 'Beret', 'Overalls', 'Jumpsuit', 'Leggings', 'Jogger|Joggers', 'Trousers', 'Barong', 'Kimono', 'Sari', 'Poncho', 'Raincoat', 'Apron', 'Clogs', 'Flip-Flops']
  ),
  p(
    'evd-07',
    'EVERYDAY',
    'Give me a mode of transportation or vehicle.',
    ['Car', 'Bus', 'Train', 'Airplane|Plane', 'Motorcycle|Motorbike'],
    ['Bicycle|Bike', 'Jeepney|Jeep', 'Tricycle', 'Taxi|Cab', 'Boat', 'Ship', 'Truck', 'Van', 'Helicopter', 'Subway|MRT|LRT', 'Scooter'],
    ['Ferry', 'Yacht', 'Canoe', 'Kayak', 'Submarine', 'Jet|Jet Ski', 'Rocket', 'Spaceship', 'Hot Air Balloon', 'Blimp', 'Tram', 'Trolley', 'Kalesa', 'Pedicab', 'Rickshaw', 'Tuk-Tuk', 'Ambulance', 'Fire Truck', 'Tractor', 'Skateboard', 'Rollerblades', 'Segway', 'Gondola', 'Cable Car', 'Sled', 'Snowmobile', 'ATV', 'Limousine', 'RV|Camper', 'Hovercraft']
  ),
  p(
    'evd-08',
    'EVERYDAY',
    'Name a month of the year.',
    ['January|Jan', 'December|Dec', 'May', 'June', 'July'],
    ['February|Feb', 'March|Mar', 'April|Apr', 'August|Aug', 'September|Sep|Sept', 'October|Oct', 'November|Nov'],
    []
  ),
  p(
    'evd-09',
    'EVERYDAY',
    'Give me something you bring when going to the beach.',
    ['Towel', 'Sunscreen|Sunblock', 'Sunglasses|Shades', 'Swimsuit|Trunks|Bikini', 'Slippers|Flip-Flops'],
    ['Hat|Cap', 'Water', 'Food|Snacks', 'Camera', 'Phone', 'Beach Ball', 'Umbrella', 'Extra Clothes|Clothes', 'Bag|Tote Bag', 'Goggles'],
    ['Snorkel', 'Surfboard', 'Floatie|Floater', 'Cooler', 'Mat|Banig', 'Tent', 'Speaker', 'Power Bank', 'Book', 'Sandals', 'Rash Guard', 'Life Jacket', 'Bucket', 'Shovel', 'Frisbee', 'Volleyball', 'Aloe Vera', 'Lip Balm', 'Comb', 'Shampoo', 'Soap', 'Dry Bag', 'Money|Wallet']
  ),
  p(
    'evd-10',
    'EVERYDAY',
    'Name a school subject.',
    ['Math|Mathematics', 'Science', 'English', 'History', 'Filipino'],
    ['PE|Physical Education', 'Art|Arts', 'Music', 'Biology', 'Chemistry', 'Physics', 'Geography', 'Computer|ICT', 'Social Studies|Araling Panlipunan', 'Economics'],
    ['Algebra', 'Geometry', 'Calculus', 'Statistics', 'Trigonometry', 'Literature', 'Philosophy', 'Psychology', 'Sociology', 'Values Education|ESP', 'MAPEH', 'TLE', 'Home Economics', 'Accounting', 'Business', 'Marketing', 'Programming', 'Spanish', 'French', 'Japanese', 'Drama|Theater', 'Health', 'Astronomy', 'Ethics', 'Law', 'Civics', 'Journalism', 'Research']
  ),
  p(
    'evd-11',
    'EVERYDAY',
    'Give me a piece of furniture in a house.',
    ['Bed', 'Chair', 'Table', 'Sofa|Couch', 'Cabinet'],
    ['Desk', 'Wardrobe|Closet', 'Bookshelf|Shelf', 'Dining Table', 'Coffee Table', 'Dresser', 'Stool', 'Bench', 'Lamp', 'Mirror'],
    ['Armchair', 'Recliner', 'Ottoman', 'Nightstand', 'Side Table', 'TV Stand', 'Bunk Bed', 'Crib', 'Hammock', 'Futon', 'Bean Bag', 'Cupboard', 'Drawer|Chest of Drawers', 'Pantry', 'Rocking Chair', 'Bar Stool', 'Vanity', 'Shoe Rack', 'Coat Rack', 'Headboard', 'Mattress', 'Divan', 'Credenza', 'Sideboard']
  ),
  p(
    'evd-12',
    'EVERYDAY',
    'Name a holiday or celebration around the world.',
    ['Christmas', 'New Year|New Years', 'Halloween', 'Valentines Day|Valentine|Valentines', 'Easter'],
    ['Thanksgiving', 'Independence Day', 'Chinese New Year|Lunar New Year', 'Mothers Day', 'Fathers Day', 'Birthday', 'Fiesta', 'Holy Week', 'All Saints Day|Undas', 'Eid|Eid al-Fitr'],
    ['Diwali', 'Hanukkah', 'Passover', 'Ramadan', 'Labor Day', 'Memorial Day', 'Veterans Day', 'St Patricks Day', 'Cinco de Mayo', 'April Fools', 'Earth Day', 'Rizal Day', 'Bonifacio Day', 'National Heroes Day', 'Sinulog', 'Ati-Atihan', 'Panagbenga', 'Kadayawan', 'MassKara', 'Oktoberfest', 'Carnival', 'Mardi Gras', 'Boxing Day', 'Songkran', 'Holi', 'Mid-Autumn Festival', 'Obon', 'Chuseok', 'Kwanzaa']
  ),
  p(
    'evd-13',
    'EVERYDAY',
    'Give me something you find inside a wallet or purse.',
    ['Money|Cash|Bills', 'ID|ID Card', 'Credit Card|Debit Card|Card', 'Coins|Coin', 'Receipt|Receipts'],
    ['Drivers License|License', 'Photo|Picture', 'Keys|Key', 'ATM Card', 'Lipstick|Lip Balm', 'Tissue', 'Mirror', 'Comb', 'Perfume'],
    ['Passport', 'Business Card', 'Membership Card', 'Loyalty Card', 'Discount Card', 'Beep Card', 'Ticket', 'Stamp', 'Coupon', 'Voucher', 'Band-Aid', 'Alcohol|Sanitizer', 'Mint|Gum', 'Earphones', 'Hair Tie', 'Safety Pin', 'Pen', 'Medicine', 'Charm|Lucky Charm', 'Rosary', 'Checks|Checkbook', 'USB']
  ),
  p(
    'evd-14',
    'EVERYDAY',
    'Name a shape in geometry.',
    ['Circle', 'Square', 'Triangle', 'Rectangle', 'Star'],
    ['Oval|Ellipse', 'Diamond|Rhombus', 'Pentagon', 'Hexagon', 'Octagon', 'Heart', 'Cube', 'Sphere', 'Cylinder', 'Cone', 'Pyramid'],
    ['Trapezoid', 'Parallelogram', 'Heptagon', 'Nonagon', 'Decagon', 'Dodecagon', 'Crescent', 'Semicircle', 'Prism', 'Torus', 'Tetrahedron', 'Octahedron', 'Dodecahedron', 'Icosahedron', 'Kite', 'Cross', 'Arrow', 'Spiral', 'Helix', 'Ring|Annulus', 'Polygon']
  ),
  p(
    'evd-15',
    'EVERYDAY',
    'Give me a common household chore.',
    ['Washing Dishes|Wash Dishes|Dishes', 'Sweeping|Sweep', 'Laundry|Washing Clothes', 'Cooking|Cook', 'Cleaning'],
    ['Mopping|Mop', 'Vacuuming|Vacuum', 'Ironing|Iron', 'Folding Clothes|Fold Laundry', 'Taking Out Trash|Trash', 'Making the Bed|Make Bed', 'Dusting|Dust', 'Grocery Shopping|Groceries', 'Watering Plants'],
    ['Scrubbing', 'Cleaning Bathroom|Clean Toilet', 'Mowing the Lawn|Mow Lawn', 'Gardening', 'Weeding', 'Washing the Car|Car Wash', 'Walking the Dog', 'Feeding Pets', 'Organizing', 'Decluttering', 'Wiping Windows', 'Changing Sheets', 'Polishing', 'Raking Leaves', 'Shoveling Snow', 'Hanging Laundry', 'Setting the Table', 'Clearing the Table']
  ),
  p(
    'evd-16',
    'EVERYDAY',
    'Name a common phobia or fear.',
    ['Heights|Acrophobia', 'Spiders|Arachnophobia', 'Dark|Darkness|Nyctophobia', 'Snakes|Ophidiophobia', 'Clowns|Coulrophobia'],
    ['Tight Spaces|Claustrophobia', 'Flying|Airplanes', 'Water|Ocean|Thalassophobia', 'Needles|Injections', 'Blood', 'Ghosts', 'Public Speaking', 'Dogs', 'Cockroaches', 'Death'],
    ['Holes|Trypophobia', 'Germs|Mysophobia', 'Crowds|Agoraphobia', 'Failure', 'Rejection', 'Being Alone|Loneliness', 'Dentists', 'Doctors', 'Thunder|Lightning', 'Fire', 'Sharks', 'Rats|Mice', 'Insects', 'Bees', 'Birds', 'Dolls', 'Mirrors', 'Vomit', 'Choking', 'Driving', 'Deep Water', 'Social Anxiety']
  ),
  p(
    'evd-17',
    'EVERYDAY',
    'Give me a room or area inside a house.',
    ['Bedroom', 'Kitchen', 'Bathroom|CR|Restroom|Toilet', 'Living Room|Sala', 'Dining Room'],
    ['Garage', 'Balcony', 'Garden|Yard|Backyard', 'Hallway', 'Attic', 'Basement', 'Laundry Room', 'Office|Study', 'Porch|Patio'],
    ['Foyer|Entryway', 'Pantry', 'Closet', 'Storage Room|Bodega', 'Guest Room', 'Master Bedroom', 'Playroom', 'Gym', 'Library', 'Rooftop|Roof Deck', 'Terrace', 'Veranda', 'Cellar', 'Mudroom', 'Sunroom', 'Conservatory', 'Nursery', 'Den', 'Loft', 'Utility Room', 'Driveway', 'Pool']
  ),
  p(
    'evd-18',
    'EVERYDAY',
    'Name a tool found in a toolbox.',
    ['Hammer', 'Screwdriver', 'Wrench', 'Pliers', 'Saw'],
    ['Drill', 'Tape Measure|Measuring Tape', 'Nails|Nail', 'Screws|Screw', 'Level', 'Utility Knife|Cutter', 'Allen Wrench|Hex Key', 'Sandpaper', 'Glue', 'Duct Tape|Tape'],
    ['Chisel', 'File', 'Clamp', 'Crowbar', 'Mallet', 'Sledgehammer', 'Hacksaw', 'Chainsaw', 'Jigsaw', 'Socket Wrench|Ratchet', 'Wire Stripper', 'Wire Cutter', 'Soldering Iron', 'Multimeter', 'Flashlight', 'Bolts', 'Nuts', 'Washers', 'Stud Finder', 'Putty Knife', 'Trowel', 'Spanner', 'Vice|Vise', 'Caulk Gun', 'Staple Gun', 'Scissors', 'Ax|Axe', 'Hatchet']
  ),
];
