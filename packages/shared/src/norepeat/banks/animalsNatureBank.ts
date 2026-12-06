import { NoRepeatPrompt } from '../../types/norepeat.types.js';
import { buildNoRepeatPrompt as p } from './bankBuilder.js';

export const ANIMALS_NATURE_BANK: NoRepeatPrompt[] = [
  p(
    'nat-01',
    'ANIMALS_NATURE',
    'Give me an animal with stripes.',
    ['Tiger', 'Zebra', 'Bee|Bumblebee|Honeybee'],
    ['Skunk', 'Chipmunk', 'Clownfish', 'Hyena', 'Cat|Tabby Cat', 'Wasp', 'Caterpillar', 'Raccoon'],
    ['Okapi', 'Tasmanian Tiger|Thylacine', 'Numbat', 'Bongo', 'Lionfish', 'Tiger Shark', 'Coral Snake', 'Badger', 'Lemur|Ring-tailed Lemur', 'Garter Snake', 'Kudu', 'Zorilla']
  ),
  p(
    'nat-02',
    'ANIMALS_NATURE',
    'Name a sea or ocean creature.',
    ['Shark', 'Whale', 'Dolphin', 'Octopus', 'Turtle|Sea Turtle'],
    ['Jellyfish', 'Crab', 'Lobster', 'Starfish', 'Seahorse', 'Squid', 'Stingray', 'Seal', 'Walrus', 'Shrimp', 'Clam', 'Clownfish', 'Tuna', 'Salmon'],
    ['Orca|Killer Whale', 'Narwhal', 'Manatee', 'Dugong', 'Eel', 'Swordfish', 'Barracuda', 'Anglerfish', 'Manta Ray', 'Sea Urchin', 'Sea Anemone', 'Coral', 'Oyster', 'Mussel', 'Cuttlefish', 'Nautilus', 'Krill', 'Plankton', 'Beluga', 'Pufferfish', 'Sardine', 'Bangus']
  ),
  p(
    'nat-03',
    'ANIMALS_NATURE',
    'Give me a bird that cannot fly.',
    ['Penguin', 'Ostrich', 'Chicken', 'Kiwi'],
    ['Emu', 'Dodo', 'Cassowary', 'Rhea', 'Turkey'],
    ['Kakapo', 'Takahe', 'Weka', 'Moa', 'Elephant Bird', 'Steamer Duck', 'Flightless Cormorant', 'Guam Rail']
  ),
  p(
    'nat-04',
    'ANIMALS_NATURE',
    'Name an animal found in the Chinese Zodiac.',
    ['Dragon', 'Tiger', 'Rat|Mouse', 'Rabbit|Hare', 'Snake'],
    ['Ox|Cow|Bull', 'Horse', 'Goat|Sheep', 'Monkey', 'Rooster|Chicken', 'Dog', 'Pig|Boar'],
    ['Cat']
  ),
  p(
    'nat-05',
    'ANIMALS_NATURE',
    'Give me a common household pet.',
    ['Dog', 'Cat', 'Fish|Goldfish', 'Bird|Parrot', 'Hamster'],
    ['Rabbit|Bunny', 'Turtle|Tortoise', 'Guinea Pig', 'Lizard|Gecko', 'Snake', 'Ferret', 'Mouse', 'Rat'],
    ['Hedgehog', 'Chinchilla', 'Hermit Crab', 'Tarantula', 'Frog', 'Axolotl', 'Iguana', 'Bearded Dragon', 'Betta', 'Canary', 'Budgie|Parakeet', 'Cockatiel', 'Lovebird', 'Sugar Glider', 'Gerbil', 'Pig|Mini Pig']
  ),
  p(
    'nat-06',
    'ANIMALS_NATURE',
    'Name a planet in our Solar System.',
    ['Earth', 'Mars', 'Jupiter', 'Saturn'],
    ['Mercury', 'Venus', 'Uranus', 'Neptune'],
    ['Pluto']
  ),
  p(
    'nat-07',
    'ANIMALS_NATURE',
    'Give me an animal native to or famous in Africa.',
    ['Lion', 'Elephant', 'Giraffe', 'Zebra', 'Hippo|Hippopotamus'],
    ['Rhino|Rhinoceros', 'Cheetah', 'Leopard', 'Gorilla', 'Chimpanzee', 'Hyena', 'Crocodile', 'Ostrich', 'Baboon', 'Meerkat', 'Gazelle', 'Flamingo'],
    ['Wildebeest', 'Warthog', 'Impala', 'Okapi', 'Mandrill', 'Aardvark', 'Pangolin', 'Fennec Fox', 'Caracal', 'Serval', 'African Wild Dog', 'Jackal', 'Springbok', 'Kudu', 'Oryx', 'Lemur', 'Chameleon', 'Honey Badger']
  ),
  p(
    'nat-08',
    'ANIMALS_NATURE',
    'Name a flower.',
    ['Rose', 'Sunflower', 'Tulip', 'Daisy', 'Sampaguita'],
    ['Lily', 'Orchid', 'Lotus', 'Gumamela|Hibiscus', 'Jasmine', 'Lavender', 'Dandelion', 'Carnation', 'Cherry Blossom|Sakura', 'Marigold'],
    ['Peony', 'Hydrangea', 'Dahlia', 'Iris', 'Poppy', 'Chrysanthemum', 'Magnolia', 'Camellia', 'Gardenia', 'Wisteria', 'Bougainvillea', 'Ilang-Ilang|Ylang-Ylang', 'Santan', 'Kalachuchi|Plumeria', 'Rafflesia', 'Violet', 'Pansy', 'Begonia', 'Zinnia', 'Aster', 'Buttercup', 'Bluebell']
  ),
  p(
    'nat-09',
    'ANIMALS_NATURE',
    'Give me a type of weather or natural disaster.',
    ['Rain', 'Typhoon|Hurricane', 'Earthquake', 'Thunderstorm|Storm', 'Snow'],
    ['Tornado', 'Tsunami', 'Flood', 'Volcano|Volcanic Eruption', 'Drought', 'Fog', 'Hail', 'Wind', 'Lightning', 'Heatwave', 'Blizzard', 'Wildfire'],
    ['Landslide', 'Avalanche', 'Cyclone', 'Monsoon|Habagat|Amihan', 'Sleet', 'Drizzle', 'Mist', 'Frost', 'Sandstorm', 'Dust Storm', 'Sinkhole', 'Smog', 'Rainbow', 'Sunshine|Sunny', 'Cloudy|Overcast']
  ),
  p(
    'nat-10',
    'ANIMALS_NATURE',
    'Name an insect or bug.',
    ['Ant', 'Mosquito', 'Butterfly', 'Cockroach|Roach', 'Bee'],
    ['Fly|Housefly', 'Spider', 'Grasshopper', 'Ladybug', 'Dragonfly', 'Beetle', 'Moth', 'Cricket', 'Wasp', 'Termite', 'Firefly', 'Caterpillar'],
    ['Praying Mantis|Mantis', 'Locust', 'Cicada', 'Flea', 'Louse|Lice', 'Tick', 'Centipede', 'Millipede', 'Scorpion', 'Hornet', 'Bumblebee', 'Aphid', 'Weevil', 'Stink Bug', 'Stick Insect', 'Mayfly', 'Silverfish', 'Earwig', 'Gnat', 'Mite']
  ),
  p(
    'nat-11',
    'ANIMALS_NATURE',
    'Give me a dog breed.',
    ['Golden Retriever', 'Poodle', 'Bulldog', 'Shih Tzu', 'Chihuahua', 'Husky|Siberian Husky'],
    ['German Shepherd', 'Labrador|Labrador Retriever', 'Beagle', 'Pug', 'Pomeranian', 'Corgi', 'Dachshund', 'Rottweiler', 'Doberman', 'Aspin|Askal', 'Dalmatian', 'Pitbull|Pit Bull', 'Chow Chow'],
    ['Boxer', 'Border Collie', 'Australian Shepherd', 'Great Dane', 'Maltese', 'Yorkshire Terrier|Yorkie', 'Jack Russell', 'Cocker Spaniel', 'Bichon Frise', 'Samoyed', 'Akita', 'Shiba Inu', 'Saint Bernard', 'Mastiff', 'Greyhound', 'Whippet', 'Basset Hound', 'Schnauzer', 'Papillon', 'Pekingese']
  ),
  p(
    'nat-12',
    'ANIMALS_NATURE',
    'Name an animal that lives in cold or polar climates.',
    ['Polar Bear', 'Penguin', 'Seal', 'Arctic Fox'],
    ['Walrus', 'Reindeer|Caribou', 'Snowy Owl', 'Orca|Killer Whale', 'Husky', 'Wolf|Arctic Wolf', 'Moose', 'Beluga'],
    ['Narwhal', 'Puffin', 'Snow Leopard', 'Musk Ox', 'Arctic Hare', 'Lemming', 'Wolverine', 'Lynx', 'Pika', 'Albatross', 'Leopard Seal', 'Emperor Penguin', 'Krill', 'Mountain Goat']
  ),
  p(
    'nat-13',
    'ANIMALS_NATURE',
    'Give me a type of tree.',
    ['Oak', 'Pine', 'Coconut|Coconut Tree', 'Mango|Mango Tree', 'Bamboo'],
    ['Maple', 'Palm|Palm Tree', 'Narra', 'Acacia', 'Mahogany', 'Willow', 'Cherry Blossom|Sakura', 'Banana|Banana Tree', 'Banyan|Balete', 'Birch', 'Cedar'],
    ['Redwood', 'Sequoia', 'Cypress', 'Eucalyptus', 'Baobab', 'Teak', 'Spruce', 'Fir', 'Elm', 'Ash', 'Walnut', 'Chestnut', 'Olive', 'Fig', 'Mangrove', 'Molave', 'Ipil-Ipil', 'Talisay', 'Ginkgo', 'Sycamore', 'Poplar', 'Magnolia']
  ),
  p(
    'nat-14',
    'ANIMALS_NATURE',
    'Name a reptile or amphibian.',
    ['Snake', 'Crocodile', 'Frog', 'Turtle', 'Lizard'],
    ['Alligator', 'Gecko|Butiki', 'Toad', 'Chameleon', 'Iguana', 'Tortoise', 'Komodo Dragon', 'Cobra', 'Python'],
    ['Salamander', 'Newt', 'Axolotl', 'Viper', 'Rattlesnake', 'Boa', 'Anaconda', 'Monitor Lizard|Bayawak', 'Skink', 'Gharial', 'Caiman', 'Tuatara', 'Terrapin', 'Bullfrog', 'Tree Frog', 'Bearded Dragon', 'Mamba']
  ),
  p(
    'nat-15',
    'ANIMALS_NATURE',
    'Give me a chemical element from the Periodic Table.',
    ['Oxygen', 'Hydrogen', 'Gold', 'Carbon', 'Iron'],
    ['Silver', 'Helium', 'Nitrogen', 'Sodium', 'Copper', 'Calcium', 'Potassium', 'Mercury', 'Uranium', 'Aluminum|Aluminium', 'Chlorine', 'Neon', 'Lead', 'Zinc', 'Platinum'],
    ['Lithium', 'Magnesium', 'Phosphorus', 'Sulfur|Sulphur', 'Argon', 'Titanium', 'Chromium', 'Nickel', 'Tin', 'Iodine', 'Tungsten', 'Cobalt', 'Silicon', 'Boron', 'Fluorine', 'Krypton', 'Xenon', 'Radium', 'Plutonium', 'Arsenic', 'Barium', 'Bismuth', 'Manganese']
  ),
  p(
    'nat-16',
    'ANIMALS_NATURE',
    'Name a gemstone or precious metal.',
    ['Diamond', 'Gold', 'Silver', 'Ruby', 'Emerald'],
    ['Sapphire', 'Pearl', 'Amethyst', 'Jade', 'Opal', 'Platinum', 'Topaz', 'Turquoise', 'Quartz'],
    ['Garnet', 'Aquamarine', 'Peridot', 'Onyx', 'Obsidian', 'Amber', 'Citrine', 'Lapis Lazuli', 'Moonstone', 'Alexandrite', 'Tanzanite', 'Malachite', 'Jasper', 'Agate', 'Zircon', 'Copper', 'Titanium', 'Palladium', 'Bronze']
  ),
  p(
    'nat-17',
    'ANIMALS_NATURE',
    'Give me a nocturnal animal (active at night).',
    ['Owl', 'Bat', 'Cat', 'Raccoon'],
    ['Fox', 'Wolf', 'Hamster', 'Mouse', 'Rat', 'Cockroach', 'Firefly', 'Moth', 'Hedgehog', 'Tarsier', 'Gecko'],
    ['Badger', 'Skunk', 'Opossum|Possum', 'Coyote', 'Hyena', 'Leopard', 'Panther', 'Jaguar', 'Aye-Aye', 'Loris', 'Sugar Glider', 'Kiwi', 'Porcupine', 'Armadillo', 'Aardvark', 'Wombat', 'Koala', 'Cricket', 'Mosquito', 'Scorpion']
  ),
  p(
    'nat-18',
    'ANIMALS_NATURE',
    'Name a dinosaur or prehistoric creature.',
    ['T-Rex|Tyrannosaurus|Tyrannosaurus Rex', 'Velociraptor|Raptor', 'Triceratops', 'Stegosaurus'],
    ['Brachiosaurus', 'Pterodactyl|Pteranodon', 'Brontosaurus', 'Spinosaurus', 'Ankylosaurus', 'Mammoth|Woolly Mammoth', 'Saber-Toothed Tiger|Smilodon', 'Megalodon'],
    ['Diplodocus', 'Allosaurus', 'Parasaurolophus', 'Iguanodon', 'Pachycephalosaurus', 'Carnotaurus', 'Mosasaurus', 'Plesiosaurus', 'Archaeopteryx', 'Dilophosaurus', 'Compsognathus', 'Giganotosaurus', 'Dodo', 'Trilobite']
  ),
];
