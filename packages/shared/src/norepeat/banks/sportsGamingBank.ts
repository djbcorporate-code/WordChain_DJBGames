import { NoRepeatPrompt } from '../../types/norepeat.types.js';
import { buildNoRepeatPrompt as p } from './bankBuilder.js';

export const SPORTS_GAMING_BANK: NoRepeatPrompt[] = [
  p(
    'spt-01',
    'SPORTS_GAMING',
    'Give me an Olympic sport.',
    ['Basketball', 'Swimming', 'Boxing', 'Volleyball', 'Football|Soccer'],
    ['Tennis', 'Badminton', 'Gymnastics', 'Athletics|Track and Field', 'Weightlifting', 'Taekwondo', 'Table Tennis|Ping Pong', 'Cycling', 'Archery', 'Fencing', 'Judo', 'Wrestling', 'Golf'],
    ['Skateboarding', 'Surfing', 'Rowing', 'Sailing', 'Diving', 'Water Polo', 'Handball', 'Hockey|Field Hockey', 'Rugby', 'Triathlon', 'Equestrian', 'Shooting', 'Canoeing', 'Kayaking', 'Karate', 'Breakdancing|Breaking', 'Sport Climbing|Climbing', 'Modern Pentathlon', 'Baseball', 'Softball', 'Ice Hockey', 'Figure Skating', 'Skiing', 'Snowboarding', 'Curling', 'Bobsleigh']
  ),
  p(
    'spt-02',
    'SPORTS_GAMING',
    'Name an NBA team.',
    ['Lakers|Los Angeles Lakers', 'Warriors|Golden State Warriors', 'Bulls|Chicago Bulls', 'Celtics|Boston Celtics', 'Heat|Miami Heat'],
    ['Nets|Brooklyn Nets', 'Knicks|New York Knicks', 'Mavericks|Dallas Mavericks', 'Nuggets|Denver Nuggets', 'Bucks|Milwaukee Bucks', 'Suns|Phoenix Suns', 'Spurs|San Antonio Spurs', 'Clippers|LA Clippers', '76ers|Sixers|Philadelphia 76ers', 'Rockets|Houston Rockets', 'Cavaliers|Cavs', 'Thunder|OKC'],
    ['Raptors|Toronto Raptors', 'Timberwolves|Wolves', 'Grizzlies|Memphis Grizzlies', 'Pelicans', 'Kings|Sacramento Kings', 'Trail Blazers|Blazers', 'Jazz|Utah Jazz', 'Pacers|Indiana Pacers', 'Magic|Orlando Magic', 'Hawks|Atlanta Hawks', 'Hornets|Charlotte Hornets', 'Pistons|Detroit Pistons', 'Wizards|Washington Wizards']
  ),
  p(
    'spt-03',
    'SPORTS_GAMING',
    'Give me a popular video game.',
    ['Minecraft', 'Roblox', 'Mobile Legends|MLBB|ML', 'Valorant', 'GTA|Grand Theft Auto'],
    ['Fortnite', 'Dota 2|Dota', 'League of Legends|LoL', 'Call of Duty|COD', 'PUBG', 'Genshin Impact', 'Counter-Strike|CS2|CSGO', 'Among Us', 'FIFA|EA FC', 'NBA 2K', 'Super Mario|Mario', 'Tetris', 'Pokemon'],
    ['Elden Ring', 'Zelda|Legend of Zelda', 'God of War', 'Red Dead Redemption|RDR2', 'Cyberpunk 2077', 'The Witcher|Witcher 3', 'Skyrim', 'Overwatch', 'Apex Legends', 'Rocket League', 'Clash of Clans|COC', 'Clash Royale', 'Brawl Stars', 'Candy Crush', 'Subway Surfers', 'Plants vs Zombies|PvZ', 'Stardew Valley', 'Terraria', 'Hollow Knight', 'Fall Guys', 'Resident Evil', 'Silent Hill', 'Final Fantasy', 'Street Fighter', 'Tekken', 'Mortal Kombat', 'Smash Bros', 'Animal Crossing', 'Honkai Star Rail', 'Free Fire', 'Pac-Man|Pacman', 'Chess']
  ),
  p(
    'spt-04',
    'SPORTS_GAMING',
    'Name a Mobile Legends (MLBB) hero.',
    ['Fanny', 'Gusion', 'Layla', 'Miya', 'Chou', 'Franco'],
    ['Tigreal', 'Zilong', 'Alucard', 'Nana', 'Angela', 'Lancelot', 'Ling', 'Hayabusa', 'Kagura', 'Aldous', 'Eudora', 'Balmond', 'Saber', 'Karina', 'Lesley', 'Granger', 'Wanwan', 'Beatrix', 'Moskov', 'Claude'],
    ['Selena', 'Lunox', 'Valentina', 'Pharsa', 'Cecilion', 'Xavier', 'Julian', 'Yin', 'Fredrinn', 'Arlott', 'Nolan', 'Joy', 'Cici', 'Chip', 'Zhuxin', 'Suyou', 'Lukas', 'Kalea', 'Yu Zhong', 'Paquito', 'Lapu-Lapu', 'Esmeralda', 'Khufra', 'Atlas', 'Estes', 'Rafaela', 'Diggie', 'Mathilda', 'Floryn', 'Brody', 'Melissa', 'Ixia', 'Karrie', 'Bruno', 'Clint', 'Bene|Benedetta', 'Aamon', 'Harley', 'Dyrroth', 'Martis', 'Alpha', 'Argus', 'Sun', 'Ruby', 'Guinevere', 'Freya', 'Badang', 'Gatotkaca', 'Johnson', 'Minotaur', 'Hylos', 'Belerick', 'Gloo', 'Vexana', 'Odette', 'Vale', 'Valir', 'Yve', 'Novaria', 'Lylia', 'Harith', 'Cyclops', 'Chang e|Change', 'Natan', 'Hanabi', 'Irithel', 'Kimmy', 'Popol and Kupa', 'Roger', 'Yi Sun-shin', 'Helcurt', 'Natalia', 'Hanzo', 'Karina', 'Baxia', 'Barats', 'Akai', 'Edith']
  ),
  p(
    'spt-05',
    'SPORTS_GAMING',
    'Give me a car brand.',
    ['Toyota', 'Honda', 'Ford', 'Ferrari', 'BMW', 'Mercedes|Mercedes-Benz'],
    ['Nissan', 'Mitsubishi', 'Hyundai', 'Kia', 'Suzuki', 'Chevrolet|Chevy', 'Audi', 'Porsche', 'Lamborghini', 'Tesla', 'Volkswagen|VW', 'Mazda', 'Subaru', 'Isuzu'],
    ['Lexus', 'Volvo', 'Jeep', 'Dodge', 'Ram', 'GMC', 'Cadillac', 'Buick', 'Chrysler', 'Jaguar', 'Land Rover', 'Range Rover', 'Mini', 'Rolls-Royce', 'Bentley', 'Aston Martin', 'McLaren', 'Bugatti', 'Maserati', 'Alfa Romeo', 'Fiat', 'Peugeot', 'Renault', 'Citroen', 'Skoda', 'Geely', 'BYD', 'MG', 'Chery', 'Foton', 'Acura', 'Infiniti', 'Genesis', 'Rivian', 'Lucid', 'Koenigsegg', 'Pagani']
  ),
  p(
    'spt-06',
    'SPORTS_GAMING',
    'Name a smartphone or tech brand.',
    ['Apple', 'Samsung', 'Xiaomi', 'Oppo', 'Vivo'],
    ['Huawei', 'Realme', 'Google', 'Sony', 'ASUS|Asus', 'Lenovo', 'Acer', 'Dell', 'HP', 'Microsoft', 'Nokia', 'OnePlus', 'Infinix', 'Tecno', 'Poco'],
    ['Honor', 'Nothing', 'Motorola', 'LG', 'HTC', 'BlackBerry', 'RedMagic', 'ZTE', 'Cherry Mobile', 'MyPhone', 'MSI', 'Razer', 'Logitech', 'Intel', 'AMD', 'Nvidia', 'Canon', 'Nikon', 'Nintendo', 'Bose', 'JBL', 'Anker', 'Dyson', 'Philips', 'Toshiba', 'Panasonic', 'Sharp', 'Garmin', 'Fitbit']
  ),
  p(
    'spt-07',
    'SPORTS_GAMING',
    'Give me a social media or messaging app.',
    ['Facebook|FB', 'Instagram|IG', 'TikTok', 'YouTube|YT', 'Messenger'],
    ['X|Twitter', 'WhatsApp', 'Discord', 'Snapchat', 'Telegram', 'Reddit', 'LinkedIn', 'Pinterest', 'Threads', 'Viber', 'Twitch'],
    ['WeChat', 'Line', 'KakaoTalk', 'Signal', 'Tumblr', 'Quora', 'BeReal', 'Bluesky', 'Mastodon', 'Skype', 'Zoom', 'Slack', 'Teams|Microsoft Teams', 'Kumu', 'Bigo', 'Clubhouse', 'Tinder', 'Bumble', 'Weibo', 'Douyin', 'Lemon8']
  ),
  p(
    'spt-08',
    'SPORTS_GAMING',
    'Name a sport played with a ball.',
    ['Basketball', 'Football|Soccer', 'Volleyball', 'Tennis', 'Baseball'],
    ['Golf', 'Bowling', 'Table Tennis|Ping Pong', 'Rugby', 'Cricket', 'Softball', 'Dodgeball', 'Billiards|Pool', 'Water Polo', 'Handball', 'American Football'],
    ['Polo', 'Lacrosse', 'Squash', 'Racquetball', 'Sepak Takraw', 'Futsal', 'Snooker', 'Bocce', 'Croquet', 'Pickleball', 'Netball', 'Kickball', 'Gaelic Football', 'Hurling', 'Floorball', 'Spikeball']
  ),
  p(
    'spt-09',
    'SPORTS_GAMING',
    'Give me a famous athlete (past or present).',
    ['Michael Jordan|Jordan', 'LeBron James|LeBron', 'Kobe Bryant|Kobe', 'Manny Pacquiao|Pacquiao', 'Lionel Messi|Messi', 'Cristiano Ronaldo|Ronaldo'],
    ['Stephen Curry|Steph Curry|Curry', 'Usain Bolt', 'Serena Williams', 'Rafael Nadal', 'Roger Federer', 'Novak Djokovic', 'Tiger Woods', 'Muhammad Ali', 'Mike Tyson', 'Carlos Yulo', 'Hidilyn Diaz', 'Shohei Ohtani', 'Neymar', 'Kylian Mbappe|Mbappe'],
    ['Tom Brady', 'Patrick Mahomes', 'Simone Biles', 'Michael Phelps', 'Lewis Hamilton', 'Max Verstappen', 'Conor McGregor', 'Floyd Mayweather', 'Kevin Durant', 'Nikola Jokic', 'Giannis Antetokounmpo', 'Luka Doncic', 'Shaquille ONeal|Shaq', 'Pele', 'Diego Maradona', 'David Beckham', 'Efren Reyes|Bata Reyes', 'EJ Obiena', 'Alyssa Valdez', 'Kai Sotto', 'June Mar Fajardo', 'Alex Eala', 'Wayne Gretzky', 'Babe Ruth', 'Bruce Lee', 'Naomi Osaka', 'Coco Gauff', 'Victor Wembanyama']
  ),
  p(
    'spt-10',
    'SPORTS_GAMING',
    'Name a Dota 2 hero.',
    ['Pudge', 'Invoker', 'Juggernaut', 'Phantom Assassin|PA', 'Sniper'],
    ['Anti-Mage|AM', 'Axe', 'Crystal Maiden|CM', 'Shadow Fiend|SF', 'Storm Spirit', 'Zeus', 'Lion', 'Lina', 'Drow Ranger', 'Earthshaker', 'Rubick', 'Faceless Void', 'Sven', 'Slark', 'Tinker', 'Ember Spirit'],
    ['Morphling', 'Meepo', 'Techies', 'Wraith King', 'Witch Doctor', 'Shadow Shaman', 'Puck', 'Queen of Pain|QoP', 'Windranger', 'Mirana', 'Kunkka', 'Tidehunter', 'Enigma', 'Magnus', 'Mars', 'Primal Beast', 'Muerta', 'Ringmaster', 'Kez', 'Marci', 'Dawnbreaker', 'Hoodwink', 'Snapfire', 'Void Spirit', 'Monkey King', 'Riki', 'Bounty Hunter', 'Bloodseeker', 'Huskar', 'Ursa', 'Troll Warlord', 'Medusa', 'Terrorblade', 'Spectre', 'Luna', 'gyrocopter', 'Bristleback', 'Centaur', 'Doom', 'Legion Commander', 'Dragon Knight', 'Chaos Knight', 'Tiny', 'Tusk', 'Ogre Magi', 'Dazzle', 'Oracle', 'Io', 'Silencer', 'Necrophos', 'Death Prophet', 'Pugna', 'Skywrath Mage', 'Lich', 'Bane', 'Vengeful Spirit', 'Nyx Assassin', 'Weaver', 'Clinkz', 'Viper', 'Venomancer', 'Alchemist', 'Lone Druid', 'Nature Prophet|Natures Prophet', 'Chen', 'Enchantress']
  ),
  p(
    'spt-11',
    'SPORTS_GAMING',
    'Give me a programming language or web technology.',
    ['Python', 'JavaScript|JS', 'Java', 'C++|CPP', 'HTML'],
    ['CSS', 'TypeScript|TS', 'C#|C Sharp', 'PHP', 'SQL', 'C', 'Ruby', 'Swift', 'Kotlin', 'Go|Golang', 'Rust', 'React', 'Node|Node.js'],
    ['Dart', 'Flutter', 'R', 'MATLAB', 'Scala', 'Perl', 'Elixir', 'Haskell', 'Lua', 'Assembly', 'Shell|Bash', 'PowerShell', 'Solidity', 'Zig', 'Vue', 'Angular', 'Svelte', 'Next.js|NextJS', 'GraphQL', 'Docker', 'COBOL', 'Fortran', 'Pascal', 'Objective-C', 'Groovy', 'Clojure', 'F#']
  ),
  p(
    'spt-12',
    'SPORTS_GAMING',
    'Name a board game or card game.',
    ['Chess', 'Monopoly', 'Uno', 'Scrabble', 'Poker'],
    ['Checkers|Dama', 'Snakes and Ladders', 'Clue|Cluedo', 'Risk', 'Jenga', 'Blackjack', 'Solitaire', 'Tongits', 'Pusoy|Pusoy Dos', 'Mahjong', 'Domino|Dominoes', 'Connect 4|Connect Four', 'Battleship', 'Game of Life'],
    ['Catan|Settlers of Catan', 'Ticket to Ride', 'Codenames', 'Werewolf', 'Mafia', 'Exploding Kittens', 'Cards Against Humanity', 'Go', 'Backgammon', 'Othello|Reversi', 'Ludo', 'Sorry', 'Twister', 'Pictionary', 'Taboo', 'Trivial Pursuit', 'Boggle', 'Yahtzee', 'Rummy', 'Bridge', 'Spades', 'Hearts', 'Go Fish', 'Old Maid', 'Sungka', 'Magic the Gathering|MTG', 'Yu-Gi-Oh|Yugioh', 'Dungeons and Dragons|D&D', 'Dixit', 'Pandemic', 'Azul', 'Wingspan']
  ),
  p(
    'spt-13',
    'SPORTS_GAMING',
    'Give me a gaming console or platform.',
    ['PlayStation|PS5|PS4|PS3|PS2|PS1', 'Xbox', 'Nintendo Switch|Switch', 'PC|Computer'],
    ['Game Boy|Gameboy', 'Nintendo DS|3DS', 'PSP|PS Vita', 'Wii|Wii U', 'Steam Deck', 'Mobile|Phone', 'Nintendo 64|N64', 'NES', 'SNES'],
    ['Sega Genesis', 'Dreamcast', 'GameCube', 'Atari', 'ROG Ally', 'Lenovo Legion Go', 'Oculus|Meta Quest', 'Game Gear', 'Neo Geo', 'Saturn|Sega Saturn', 'Arcade', 'Steam', 'Epic Games']
  ),
  p(
    'spt-14',
    'SPORTS_GAMING',
    'Name a sportswear or sneaker brand.',
    ['Nike', 'Adidas', 'Puma', 'New Balance', 'Converse'],
    ['Jordan|Air Jordan', 'Vans', 'Under Armour', 'Reebok', 'Skechers', 'Asics', 'Anta', 'Fila', 'World Balance'],
    ['Crocs', 'On|On Running', 'Hoka', 'Salomon', 'Brooks', 'Saucony', 'Mizuno', 'Lululemon', 'Gymshark', 'Champion', 'Umbro', 'Kappa', 'Diadora', 'Li-Ning|Lining', 'Peak', '361', 'Timberland', 'Dr Martens', 'Birkenstock', 'K-Swiss', 'DC Shoes', 'Etnies', 'Oakley', 'North Face', 'Columbia', 'Patagonia', 'Speedo', 'Yonex', 'Wilson', 'Spalding']
  ),
  p(
    'spt-15',
    'SPORTS_GAMING',
    'Give me a martial art or combat sport.',
    ['Boxing', 'Karate', 'Taekwondo', 'Judo', 'MMA|UFC'],
    ['Muay Thai', 'Kung Fu|Wushu', 'Wrestling', 'Jiu-Jitsu|BJJ', 'Kickboxing', 'Arnis|Eskrima|Kali', 'Fencing', 'Sumo'],
    ['Aikido', 'Capoeira', 'Krav Maga', 'Kendo', 'Sambo', 'Silat', 'Wing Chun', 'Jeet Kune Do', 'Tai Chi', 'Hapkido', 'Ninjutsu', 'Savate', 'Lethwei', 'Pankration', 'Kyokushin', 'Yaw-Yan']
  ),
  p(
    'spt-16',
    'SPORTS_GAMING',
    'Name a piece in a standard game of Chess.',
    ['King', 'Queen', 'Pawn'],
    ['Knight', 'Bishop', 'Rook'],
    ['Castle']
  ),
  p(
    'spt-17',
    'SPORTS_GAMING',
    'Give me a famous football (soccer) club.',
    ['Real Madrid', 'Barcelona|FC Barcelona|Barca', 'Manchester United|Man Utd', 'Liverpool', 'PSG|Paris Saint-Germain'],
    ['Manchester City|Man City', 'Chelsea', 'Arsenal', 'Bayern Munich|Bayern', 'Juventus', 'AC Milan', 'Inter Milan', 'Inter Miami', 'Al Nassr', 'Tottenham|Spurs', 'Atletico Madrid'],
    ['Borussia Dortmund|Dortmund', 'Ajax', 'Benfica', 'Porto', 'Napoli', 'Roma|AS Roma', 'Sevilla', 'Valencia', 'Newcastle', 'Aston Villa', 'West Ham', 'Everton', 'Celtic', 'Rangers', 'Boca Juniors', 'River Plate', 'Santos', 'Flamengo', 'Bayer Leverkusen', 'RB Leipzig', 'Lyon', 'Marseille', 'Monaco', 'Lazio', 'Fiorentina', 'Galatasaray', 'Kaya FC']
  ),
  p(
    'spt-18',
    'SPORTS_GAMING',
    'Name a Valorant agent.',
    ['Jett', 'Reyna', 'Sage', 'Phoenix', 'Omen'],
    ['Sova', 'Raze', 'Chamber', 'Killjoy', 'Cypher', 'Viper', 'Brimstone', 'Breach', 'Skye', 'Yoru', 'Neon', 'Fade', 'Gekko', 'Iso', 'Clove'],
    ['KAY/O|Kayo', 'Astra', 'Harbor', 'Deadlock', 'Vyse', 'Tejo', 'Waylay']
  ),
];
