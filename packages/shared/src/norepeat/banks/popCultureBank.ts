import { NoRepeatPrompt } from '../../types/norepeat.types.js';
import { buildNoRepeatPrompt as p } from './bankBuilder.js';

export const POP_CULTURE_BANK: NoRepeatPrompt[] = [
  p(
    'pop-01',
    'POP_CULTURE',
    'Give me a Marvel superhero.',
    ['Spider-Man|Spiderman', 'Iron Man|Ironman', 'Thor', 'Captain America', 'Hulk'],
    ['Black Widow', 'Doctor Strange', 'Black Panther', 'Deadpool', 'Wolverine', 'Scarlet Witch|Wanda', 'Ant-Man|Antman', 'Hawkeye', 'Captain Marvel', 'Star-Lord', 'Groot', 'Rocket'],
    ['Vision', 'Falcon', 'Winter Soldier|Bucky', 'Daredevil', 'Punisher', 'Ghost Rider', 'Silver Surfer', 'Cyclops', 'Storm', 'Jean Grey', 'Professor X', 'Shang-Chi', 'Moon Knight', 'She-Hulk', 'Ms Marvel', 'Blade', 'Luke Cage', 'Iron Fist', 'Gambit', 'Rogue', 'Nightcrawler', 'Miles Morales', 'Hawkeye', 'Valkyrie', 'War Machine']
  ),
  p(
    'pop-02',
    'POP_CULTURE',
    'Name a Disney princess or heroine.',
    ['Cinderella', 'Snow White', 'Elsa', 'Ariel', 'Belle'],
    ['Mulan', 'Jasmine', 'Rapunzel', 'Moana', 'Anna', 'Aurora|Sleeping Beauty', 'Pocahontas', 'Tiana', 'Merida'],
    ['Raya', 'Mirabel', 'Megara', 'Esmeralda', 'Jane', 'Kida', 'Tinker Bell', 'Lilo', 'Vanellope', 'Giselle', 'Anastasia', 'Alice', 'Wendy', 'Nala']
  ),
  p(
    'pop-03',
    'POP_CULTURE',
    'Give me a popular anime series.',
    ['Naruto', 'One Piece', 'Dragon Ball|Dragon Ball Z|DBZ', 'Attack on Titan|AOT', 'Demon Slayer'],
    ['Jujutsu Kaisen|JJK', 'Death Note', 'My Hero Academia|MHA', 'Bleach', 'Pokemon', 'Hunter x Hunter|HxH', 'Chainsaw Man', 'Spy x Family', 'Fullmetal Alchemist', 'Tokyo Ghoul', 'Haikyuu|Haikyu', 'Slam Dunk', 'Sailor Moon'],
    ['Solo Leveling', 'Frieren', 'One Punch Man', 'Sword Art Online|SAO', 'Fairy Tail', 'Black Clover', 'Blue Lock', 'Vinland Saga', 'Steins Gate', 'Code Geass', 'Cowboy Bebop', 'Neon Genesis Evangelion|Evangelion', 'JoJo|JoJos Bizarre Adventure', 'Gintama', 'Inuyasha', 'Yu Yu Hakusho|Ghost Fighter', 'Voltes V', 'Doraemon', 'Detective Conan', 'Mob Psycho 100', 'Dr Stone', 'Berserk', 'Monster']
  ),
  p(
    'pop-04',
    'POP_CULTURE',
    'Name a musical instrument.',
    ['Guitar', 'Piano', 'Drums|Drum', 'Violin', 'Flute'],
    ['Saxophone', 'Trumpet', 'Ukulele', 'Bass|Bass Guitar', 'Keyboard', 'Cello', 'Harp', 'Harmonica', 'Clarinet', 'Trombone', 'Accordion'],
    ['Banjo', 'Mandolin', 'Oboe', 'Bassoon', 'Tuba', 'French Horn', 'Xylophone', 'Marimba', 'Tambourine', 'Bongos', 'Conga', 'Cajon', 'Sitar', 'Bagpipes', 'Organ', 'Synthesizer', 'Triangle', 'Cymbals', 'Lute', 'Recorder', 'Kalimba', 'Kulintang']
  ),
  p(
    'pop-05',
    'POP_CULTURE',
    'Give me a Filipino singer or OPM band.',
    ['Sarah Geronimo', 'Ben&Ben|Ben and Ben', 'Eraserheads', 'SB19', 'BINI', 'Moira Dela Torre|Moira'],
    ['Parokya ni Edgar', 'Regine Velasquez', 'Gary Valenciano|Gary V', 'Lea Salonga', 'Bamboo', 'Rivermaya', 'Kamikazee', 'Silent Sanctuary', 'IV of Spades', 'December Avenue', 'Zack Tabudlo', 'Arthur Nery', 'TJ Monterde', 'Cup of Joe', 'KZ Tandingan', 'Morissette'],
    ['Juan Karlos|JK Labajo', 'Gloc-9|Gloc 9', 'Flow G', 'Al James', 'Hev Abi', 'Unique Salonga', 'Lola Amour', 'Sunkissed Lola', 'Maki', 'Adie', 'Yeng Constantino', 'Kyla', 'Erik Santos', 'Ogie Alcasid', 'Martin Nievera', 'Sharon Cuneta', 'Rico Blanco', 'Ebe Dancel', 'Sugarfree', 'Sponge Cola', 'Cueshe', 'Hale', 'Mayonnaise', 'Itchyworms', 'Up Dharma Down|UDD', 'Urbandub', 'Franco', 'Slapshock', 'Aegis', 'Side A', 'Freestyle', 'South Border', 'MYMP', 'Nina', 'Juris', 'Freddie Aguilar', 'Francis M|Francis Magalona']
  ),
  p(
    'pop-06',
    'POP_CULTURE',
    'Name a global pop or rock artist/band.',
    ['Taylor Swift', 'BTS', 'Blackpink', 'Michael Jackson', 'Bruno Mars', 'Justin Bieber'],
    ['Ariana Grande', 'Ed Sheeran', 'The Weeknd|Weeknd', 'Beyonce', 'Rihanna', 'Drake', 'Adele', 'Billie Eilish', 'Olivia Rodrigo', 'Lady Gaga', 'Coldplay', 'Queen', 'The Beatles|Beatles', 'Eminem', 'Katy Perry', 'Dua Lipa', 'Harry Styles'],
    ['Sabrina Carpenter', 'SZA', 'Post Malone', 'Kendrick Lamar', 'Travis Scott', 'Doja Cat', 'Bad Bunny', 'Shakira', 'Maroon 5', 'Imagine Dragons', 'Linkin Park', 'Nirvana', 'Metallica', 'AC/DC|ACDC', 'Guns N Roses', 'Bon Jovi', 'Air Supply', 'Elvis Presley|Elvis', 'Whitney Houston', 'Celine Dion', 'Mariah Carey', 'Madonna', 'Elton John', 'Miley Cyrus', 'Selena Gomez', 'Shawn Mendes', 'Charlie Puth', 'Twice', 'NewJeans', 'Seventeen', 'Stray Kids', 'EXO']
  ),
  p(
    'pop-07',
    'POP_CULTURE',
    'Give me a Pixar or animated movie.',
    ['Toy Story', 'Finding Nemo', 'Frozen', 'Shrek', 'The Lion King|Lion King'],
    ['Inside Out', 'Coco', 'Cars', 'Monsters Inc', 'The Incredibles|Incredibles', 'Up', 'Ratatouille', 'WALL-E|Wall E', 'Despicable Me', 'Kung Fu Panda', 'Moana', 'Encanto', 'Spider-Verse|Into the Spider-Verse'],
    ['Brave', 'Soul', 'Luca', 'Turning Red', 'Elemental', 'A Bugs Life|Bugs Life', 'How to Train Your Dragon', 'Madagascar', 'Ice Age', 'Zootopia', 'Big Hero 6', 'Tangled', 'Wreck-It Ralph', 'Spirited Away', 'Your Name', 'Suzume', 'Megamind', 'Coraline', 'Puss in Boots', 'Minions', 'Rango', 'Aladdin', 'Mulan', 'Beauty and the Beast', 'Tarzan']
  ),
  p(
    'pop-08',
    'POP_CULTURE',
    'Name a DC Comics superhero or villain.',
    ['Batman', 'Superman', 'Wonder Woman', 'Joker', 'The Flash|Flash'],
    ['Aquaman', 'Harley Quinn', 'Robin', 'Catwoman', 'Green Lantern', 'Cyborg', 'Lex Luthor', 'Shazam', 'Supergirl', 'Nightwing'],
    ['Bane', 'Penguin', 'Riddler', 'Two-Face', 'Scarecrow', 'Poison Ivy', 'Darkseid', 'Deathstroke', 'Green Arrow', 'Black Adam', 'Martian Manhunter', 'Raven', 'Starfire', 'Beast Boy', 'Batgirl', 'Constantine', 'Zatanna', 'Blue Beetle', 'Peacemaker', 'Reverse Flash', 'Brainiac', 'Doomsday']
  ),
  p(
    'pop-09',
    'POP_CULTURE',
    'Give me a music genre.',
    ['Pop', 'Rock', 'Hip-Hop|Hip Hop|Rap', 'Jazz', 'R&B|RnB'],
    ['Country', 'Classical', 'EDM|Electronic', 'Metal|Heavy Metal', 'Reggae', 'OPM', 'K-Pop|Kpop', 'Indie', 'Blues', 'Punk', 'Ballad', 'Soul'],
    ['Folk', 'Disco', 'Funk', 'Techno', 'House', 'Trance', 'Dubstep', 'Lo-Fi|Lofi', 'Gospel', 'Opera', 'Salsa', 'Bossa Nova', 'Grunge', 'Emo', 'Alternative', 'Acoustic', 'Latin', 'J-Pop|Jpop', 'Afrobeats', 'Trap', 'Drill', 'Ska', 'Bluegrass']
  ),
  p(
    'pop-10',
    'POP_CULTURE',
    'Name a famous movie franchise or series.',
    ['Harry Potter', 'Star Wars', 'Avengers|Marvel|MCU', 'Fast and Furious|Fast & Furious', 'Jurassic Park|Jurassic World'],
    ['Lord of the Rings|LOTR', 'Spider-Man', 'Batman', 'Transformers', 'James Bond|007', 'Mission Impossible', 'John Wick', 'The Matrix|Matrix', 'Pirates of the Caribbean', 'Hunger Games', 'Twilight', 'Avatar'],
    ['Indiana Jones', 'Terminator', 'Toy Story', 'Shrek', 'Despicable Me', 'X-Men', 'Star Trek', 'Dune', 'The Godfather|Godfather', 'Rocky', 'Die Hard', 'Alien', 'Predator', 'Scream', 'The Conjuring|Conjuring', 'Insidious', 'Saw', 'Mad Max', 'Planet of the Apes', 'Bourne', 'Hobbit', 'Narnia', 'Percy Jackson', 'Deadpool']
  ),
  p(
    'pop-11',
    'POP_CULTURE',
    'Give me a K-Pop group.',
    ['BTS', 'Blackpink', 'Twice', 'EXO', 'NewJeans'],
    ['Seventeen', 'Stray Kids', 'Red Velvet', 'IVE', 'aespa', 'LE SSERAFIM|Le Sserafim', 'ITZY', 'TXT|Tomorrow X Together', 'ENHYPEN', 'NCT', 'BigBang|Big Bang', 'Girls Generation|SNSD', '2NE1'],
    ['SHINee', 'Super Junior', 'GOT7', 'ATEEZ', 'TREASURE', 'Monsta X', 'Mamamoo', 'G-Idle|(G)I-DLE', 'NMIXX', 'BABYMONSTER', 'ILLIT', 'STAYC', 'RIIZE', 'ZEROBASEONE|ZB1', 'KISS OF LIFE', 'TWICE', 'Wonder Girls', 'Momoland', 'IZ*ONE|IZONE', 'Wanna One', 'Day6', 'Dreamcatcher', 'Loona', 'Everglow', 'Pentagon', 'BTOB', 'Winner', 'iKON']
  ),
  p(
    'pop-12',
    'POP_CULTURE',
    'Name a famous streaming platform or TV network.',
    ['Netflix', 'YouTube', 'Disney+|Disney Plus', 'Spotify', 'HBO|HBO Max|Max'],
    ['Amazon Prime|Prime Video', 'Hulu', 'Apple TV|Apple TV+', 'Twitch', 'Crunchyroll', 'GMA', 'ABS-CBN|Kapamilya', 'TV5', 'CNN', 'ESPN'],
    ['Viu', 'Vivamax', 'iWantTFC', 'Bilibili', 'Peacock', 'Paramount+|Paramount Plus', 'Discovery', 'National Geographic', 'BBC', 'Fox', 'NBC', 'CBS', 'ABC', 'MTV', 'Cartoon Network', 'Nickelodeon', 'Disney Channel', 'Kick', 'Tidal', 'SoundCloud', 'Apple Music']
  ),
  p(
    'pop-13',
    'POP_CULTURE',
    'Give me a Harry Potter character.',
    ['Harry Potter|Harry', 'Hermione|Hermione Granger', 'Ron|Ron Weasley', 'Dumbledore|Albus Dumbledore', 'Voldemort'],
    ['Snape|Severus Snape', 'Draco|Draco Malfoy', 'Hagrid|Rubeus Hagrid', 'Dobby', 'Sirius Black|Sirius', 'Neville|Neville Longbottom', 'Luna|Luna Lovegood', 'Ginny|Ginny Weasley', 'McGonagall'],
    ['Bellatrix', 'Fred|Fred Weasley', 'George|George Weasley', 'Cedric|Cedric Diggory', 'Lupin|Remus Lupin', 'Umbridge', 'Cho Chang', 'Moody|Mad-Eye Moody', 'Hedwig', 'Newt Scamander', 'Grindelwald', 'Lucius Malfoy', 'Molly Weasley', 'Arthur Weasley', 'Peter Pettigrew', 'James Potter', 'Lily Potter', 'Krum', 'Fleur']
  ),
  p(
    'pop-14',
    'POP_CULTURE',
    'Name a famous cartoon character.',
    ['Mickey Mouse|Mickey', 'SpongeBob|SpongeBob SquarePants', 'Tom|Tom and Jerry', 'Pikachu', 'Bugs Bunny'],
    ['Scooby-Doo|Scooby Doo', 'Doraemon', 'Ben 10', 'Patrick|Patrick Star', 'Donald Duck', 'Goofy', 'Jerry', 'Winnie the Pooh|Pooh', 'Homer Simpson|Homer', 'Bart Simpson', 'Garfield', 'Snoopy', 'Dora|Dora the Explorer'],
    ['Squidward', 'Mr Krabs', 'Sandy Cheeks', 'Daffy Duck', 'Porky Pig', 'Tweety', 'Sylvester', 'Popeye', 'Dexter', 'Courage', 'Johnny Bravo', 'Blossom', 'Bubbles', 'Buttercup', 'Finn', 'Jake', 'Gumball', 'Darwin', 'Phineas', 'Ferb', 'Perry the Platypus', 'Stitch', 'Peppa Pig', 'Bluey', 'Aang', 'Rick', 'Morty', 'Peter Griffin', 'Stewie', 'Pink Panther', 'Hello Kitty', 'Shaggy']
  ),
  p(
    'pop-15',
    'POP_CULTURE',
    'Give me a movie genre.',
    ['Action', 'Comedy', 'Horror', 'Romance', 'Sci-Fi|Science Fiction'],
    ['Drama', 'Thriller', 'Fantasy', 'Animation|Animated', 'Adventure', 'Mystery', 'Documentary', 'Musical', 'Crime'],
    ['Superhero', 'Western', 'Historical', 'War', 'Biography|Biopic', 'Family', 'Sports', 'Noir|Film Noir', 'Slasher', 'Rom-Com|Romcom', 'Anime', 'Disaster', 'Psychological', 'Suspense', 'Indie', 'Melodrama', 'Satire']
  ),
  p(
    'pop-16',
    'POP_CULTURE',
    'Name a famous Hollywood actor or actress.',
    ['Tom Cruise', 'Leonardo DiCaprio|DiCaprio', 'Robert Downey Jr|RDJ', 'Tom Holland', 'Brad Pitt'],
    ['Scarlett Johansson', 'Johnny Depp', 'Will Smith', 'Dwayne Johnson|The Rock', 'Keanu Reeves', 'Zendaya', 'Angelina Jolie', 'Chris Hemsworth', 'Chris Evans', 'Emma Watson', 'Margot Robbie', 'Morgan Freeman', 'Jackie Chan'],
    ['Ryan Reynolds', 'Cillian Murphy', 'Timothee Chalamet', 'Florence Pugh', 'Emma Stone', 'Jennifer Lawrence', 'Anne Hathaway', 'Natalie Portman', 'Meryl Streep', 'Denzel Washington', 'Tom Hanks', 'Matt Damon', 'Christian Bale', 'Hugh Jackman', 'Henry Cavill', 'Pedro Pascal', 'Harrison Ford', 'Al Pacino', 'Robert De Niro', 'Samuel L Jackson', 'Vin Diesel', 'Jason Statham', 'Ryan Gosling', 'Jake Gyllenhaal', 'Andrew Garfield', 'Tobey Maguire', 'Adam Sandler', 'Jim Carrey']
  ),
  p(
    'pop-17',
    'POP_CULTURE',
    'Give me a famous K-Drama title.',
    ['Squid Game', 'Crash Landing on You|CLOY', 'Goblin', 'Descendants of the Sun|DOTS', 'Queen of Tears'],
    ['Vincenzo', 'All of Us Are Dead', 'Itaewon Class', 'Boys Over Flowers', 'Lovely Runner', 'Business Proposal', 'Start-Up|Start Up', 'Twenty-Five Twenty-One|2521', 'The Glory', 'Kingdom', 'Hotel del Luna'],
    ['Reply 1988', 'Hospital Playlist', 'Hometown Cha-Cha-Cha', 'True Beauty', 'Strong Woman Do Bong-soon', 'Weightlifting Fairy Kim Bok-joo', 'What is Wrong with Secretary Kim|Secretary Kim', 'My Love from the Star', 'Heirs|The Heirs', 'Scarlet Heart', 'W', 'Extraordinary Attorney Woo', 'Sweet Home', 'Alchemy of Souls', 'Moving', 'King the Land', 'Marry My Husband', 'My Demon', 'Signal', 'Mouse', 'Mr Sunshine', 'Its Okay to Not Be Okay']
  ),
  p(
    'pop-18',
    'POP_CULTURE',
    'Name a Pokémon.',
    ['Pikachu', 'Charizard', 'Bulbasaur', 'Charmander', 'Squirtle'],
    ['Eevee', 'Mewtwo', 'Snorlax', 'Jigglypuff', 'Gengar', 'Meowth', 'Psyduck', 'Lucario', 'Mew', 'Gyarados', 'Magikarp', 'Dragonite'],
    ['Greninja', 'Rayquaza', 'Lugia', 'Ho-Oh', 'Umbreon', 'Sylveon', 'Gardevoir', 'Garchomp', 'Blastoise', 'Venusaur', 'Raichu', 'Pichu', 'Togepi', 'Onix', 'Machamp', 'Alakazam', 'Arcanine', 'Lapras', 'Ditto', 'Scyther', 'Tyranitar', 'Blaziken', 'Mudkip', 'Torchic', 'Treecko', 'Cyndaquil', 'Totodile', 'Chikorita', 'Mimikyu', 'Zoroark', 'Dialga', 'Palkia', 'Arceus', 'Jolteon', 'Vaporeon', 'Flareon']
  ),
];
