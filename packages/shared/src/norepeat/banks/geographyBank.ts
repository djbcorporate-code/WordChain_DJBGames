import { NoRepeatPrompt } from '../../types/norepeat.types.js';
import { buildNoRepeatPrompt as p } from './bankBuilder.js';

export const GEOGRAPHY_BANK: NoRepeatPrompt[] = [
  p(
    'geo-01',
    'GEOGRAPHY',
    'Give me a country that has the color red in its flag.',
    ['China', 'Japan', 'United States|USA|US|America', 'Philippines|PH', 'Canada', 'United Kingdom|UK|Britain'],
    ['France', 'Germany', 'Spain', 'Italy', 'South Korea|Korea', 'Vietnam', 'Indonesia', 'Thailand', 'Singapore', 'Malaysia', 'Turkey|Turkiye', 'Switzerland', 'Poland', 'Mexico', 'Russia', 'Australia', 'Norway', 'Denmark'],
    ['Portugal', 'Peru', 'Chile', 'Morocco', 'Egypt', 'Austria', 'Belgium', 'Nepal', 'Tunisia', 'Croatia', 'Colombia', 'Czech Republic|Czechia', 'Hungary', 'Kenya', 'Cuba', 'Iceland', 'New Zealand', 'Cambodia', 'Laos', 'Myanmar', 'Taiwan', 'Netherlands|Holland']
  ),
  p(
    'geo-02',
    'GEOGRAPHY',
    'Name a country located in Southeast Asia.',
    ['Philippines|PH', 'Thailand', 'Vietnam', 'Indonesia', 'Singapore', 'Malaysia'],
    ['Cambodia', 'Laos', 'Myanmar|Burma', 'Brunei'],
    ['Timor-Leste|East Timor']
  ),
  p(
    'geo-03',
    'GEOGRAPHY',
    'Give me a country that is an island nation.',
    ['Japan', 'Philippines|PH', 'Indonesia', 'United Kingdom|UK|Britain', 'Australia', 'Singapore'],
    ['New Zealand', 'Iceland', 'Ireland', 'Cuba', 'Taiwan', 'Sri Lanka', 'Jamaica', 'Madagascar', 'Maldives'],
    ['Fiji', 'Cyprus', 'Malta', 'Bahamas', 'Barbados', 'Bahrain', 'Mauritius', 'Seychelles', 'Samoa', 'Tonga', 'Haiti', 'Dominican Republic', 'Papua New Guinea', 'Cape Verde', 'Palau']
  ),
  p(
    'geo-04',
    'GEOGRAPHY',
    'Name a capital city in Europe.',
    ['Paris', 'London', 'Rome', 'Madrid', 'Berlin'],
    ['Amsterdam', 'Athens', 'Vienna', 'Lisbon', 'Dublin', 'Brussels', 'Stockholm', 'Oslo', 'Warsaw', 'Prague', 'Budapest', 'Moscow'],
    ['Bern', 'Copenhagen', 'Helsinki', 'Reykjavik', 'Zagreb', 'Sofia', 'Bucharest', 'Belgrade', 'Bratislava', 'Ljubljana', 'Tallinn', 'Riga', 'Vilnius', 'Valletta', 'Luxembourg', 'Kyiv|Kiev']
  ),
  p(
    'geo-05',
    'GEOGRAPHY',
    'Give me a city in the Philippines.',
    ['Manila', 'Cebu|Cebu City', 'Davao|Davao City', 'Quezon City|QC', 'Makati', 'Baguio|Baguio City'],
    ['Taguig', 'Pasig', 'Iloilo|Iloilo City', 'Bacolod', 'Cagayan de Oro|CDO', 'Zamboanga', 'General Santos|GenSan', 'Antipolo', 'Pasay', 'Tagaytay', 'Panabo|Panabo City', 'Tagum|Tagum City'],
    ['Vigan', 'Laoag', 'Naga', 'Legazpi', 'Tacloban', 'Dumaguete', 'Puerto Princesa', 'Butuan', 'Iligan', 'Marikina', 'Mandaluyong', 'Paranaque', 'Las Pinas', 'Muntinlupa', 'Valenzuela', 'Caloocan', 'San Juan', 'Malabon', 'Navotas', 'Batangas', 'Lipa', 'Lucena', 'Olongapo', 'Angeles', 'Dagupan', 'Tuguegarao', 'Cotabato', 'Dipolog', 'Pagadian', 'Koronadal', 'Digos', 'Mati', 'Surigao', 'Ormoc', 'Roxas', 'Kalibo', 'Bataan']
  ),
  p(
    'geo-06',
    'GEOGRAPHY',
    'Name a country in South America.',
    ['Brazil', 'Argentina', 'Colombia', 'Chile', 'Peru'],
    ['Venezuela', 'Ecuador', 'Uruguay', 'Paraguay', 'Bolivia'],
    ['Guyana', 'Suriname']
  ),
  p(
    'geo-07',
    'GEOGRAPHY',
    'Give me a country whose flag has the color blue.',
    ['United States|USA|US|America', 'Philippines|PH', 'France', 'United Kingdom|UK|Britain', 'Australia', 'Argentina'],
    ['Brazil', 'Sweden', 'Finland', 'Greece', 'Israel', 'South Korea|Korea', 'Russia', 'Thailand', 'Malaysia', 'Ukraine', 'Iceland', 'Norway', 'Netherlands|Holland'],
    ['New Zealand', 'Cambodia', 'Laos', 'Colombia', 'Venezuela', 'Uruguay', 'Chile', 'Cuba', 'Estonia', 'Kazakhstan', 'Panama', 'Honduras', 'Guatemala', 'Costa Rica', 'Croatia', 'Serbia', 'Slovakia', 'Slovenia', 'South Africa', 'India', 'Fiji', 'Palau']
  ),
  p(
    'geo-08',
    'GEOGRAPHY',
    'Name a US state.',
    ['California|CA', 'Texas|TX', 'New York|NY', 'Florida|FL', 'Hawaii|HI'],
    ['Alaska|AK', 'Washington|WA', 'Nevada|NV', 'Illinois|IL', 'Georgia|GA', 'Arizona|AZ', 'Colorado|CO', 'Michigan|MI', 'Ohio|OH', 'Pennsylvania|PA', 'Virginia|VA', 'Massachusetts|MA', 'New Jersey|NJ', 'North Carolina|NC'],
    ['Oregon', 'Utah', 'Montana', 'Wyoming', 'Idaho', 'Maine', 'Vermont', 'Delaware', 'Maryland', 'Connecticut', 'Rhode Island', 'Tennessee', 'Kentucky', 'Alabama', 'Louisiana', 'Minnesota', 'Wisconsin', 'Iowa', 'Kansas', 'Nebraska', 'Oklahoma', 'Indiana', 'Missouri', 'Arkansas', 'Mississippi', 'New Mexico', 'South Carolina', 'West Virginia', 'North Dakota', 'South Dakota', 'New Hampshire']
  ),
  p(
    'geo-09',
    'GEOGRAPHY',
    'Give me a famous world landmark or monument.',
    ['Eiffel Tower', 'Great Wall|Great Wall of China', 'Statue of Liberty', 'Taj Mahal', 'Pyramids|Pyramids of Giza'],
    ['Colosseum', 'Big Ben', 'Machu Picchu', 'Sydney Opera House', 'Christ the Redeemer', 'Mount Fuji', 'Burj Khalifa', 'Golden Gate Bridge', 'Stonehenge', 'Leaning Tower of Pisa'],
    ['Petra', 'Angkor Wat', 'Acropolis|Parthenon', 'Sagrada Familia', 'Brandenburg Gate', 'Hagia Sophia', 'Chichen Itza', 'Rizal Monument', 'Chocolate Hills', 'Banaue Rice Terraces', 'Mount Rushmore', 'Empire State Building', 'Alhambra', 'Neuschwanstein']
  ),
  p(
    'geo-10',
    'GEOGRAPHY',
    'Name a country in Africa.',
    ['Egypt', 'South Africa', 'Nigeria', 'Kenya', 'Morocco'],
    ['Ghana', 'Ethiopia', 'Algeria', 'Tanzania', 'Uganda', 'Senegal', 'Cameroon', 'Tunisia', 'Zimbabwe'],
    ['Madagascar', 'Namibia', 'Botswana', 'Rwanda', 'Zambia', 'Angola', 'Mozambique', 'Sudan', 'Libya', 'Mali', 'Ivory Coast|Cote dIvoire', 'Somalia', 'Congo|DRC', 'Mauritius', 'Seychelles', 'Malawi']
  ),
  p(
    'geo-11',
    'GEOGRAPHY',
    'Give me a country where English is an official language.',
    ['United States|USA|US|America', 'United Kingdom|UK|Britain', 'Canada', 'Australia', 'Philippines|PH'],
    ['Singapore', 'New Zealand', 'Ireland', 'India', 'South Africa', 'Jamaica', 'Nigeria', 'Kenya'],
    ['Ghana', 'Malta', 'Fiji', 'Bahamas', 'Barbados', 'Belize', 'Guyana', 'Trinidad and Tobago', 'Uganda', 'Zimbabwe', 'Namibia', 'Botswana', 'Rwanda', 'Pakistan', 'Papua New Guinea']
  ),
  p(
    'geo-12',
    'GEOGRAPHY',
    'Name a major river in the world.',
    ['Nile|Nile River', 'Amazon|Amazon River', 'Mississippi|Mississippi River', 'Yangtze|Yangtze River'],
    ['Thames|River Thames', 'Danube', 'Mekong', 'Ganges', 'Seine', 'Pasig|Pasig River', 'Yellow River', 'Rhine', 'Colorado|Colorado River'],
    ['Tigris', 'Euphrates', 'Congo|Congo River', 'Niger|Niger River', 'Volga', 'Indus', 'Zambezi', 'Rio Grande', 'Cagayan|Cagayan River', 'Agusan|Agusan River', 'Loire', 'Tiber', 'Jordan|Jordan River']
  ),
  p(
    'geo-13',
    'GEOGRAPHY',
    'Give me a country that starts with the letter "S".',
    ['Spain', 'Singapore', 'South Korea|Korea', 'Switzerland', 'Sweden'],
    ['South Africa', 'Saudi Arabia', 'Scotland', 'Sri Lanka', 'Serbia', 'Slovakia', 'Slovenia', 'Syria', 'Sudan'],
    ['Senegal', 'Somalia', 'Samoa', 'Suriname', 'Seychelles', 'Sierra Leone', 'San Marino', 'Solomon Islands', 'South Sudan']
  ),
  p(
    'geo-14',
    'GEOGRAPHY',
    'Name a famous tourist beach or island destination in the Philippines.',
    ['Boracay', 'Palawan', 'Siargao', 'Bohol', 'El Nido'],
    ['Coron', 'Cebu', 'Batanes', 'Camiguin', 'Siquijor', 'Samal|Samal Island', 'Panglao', 'La Union', 'Puerto Galera'],
    ['Bantayan', 'Malapascua', 'Pagudpud', 'Baler', 'Zambales', 'Caramoan', 'Calaguas', 'Guimaras', 'Romblon', 'Apo Island', 'Moalboal', 'Oslob', 'Mati', 'Dahican', 'Gigantes']
  ),
  p(
    'geo-15',
    'GEOGRAPHY',
    'Give me a capital city in Asia.',
    ['Tokyo', 'Manila', 'Seoul', 'Beijing', 'Bangkok'],
    ['Singapore', 'Jakarta', 'Kuala Lumpur', 'Hanoi', 'New Delhi|Delhi', 'Taipei', 'Riyadh', 'Doha', 'Abu Dhabi'],
    ['Phnom Penh', 'Vientiane', 'Naypyidaw', 'Islamabad', 'Dhaka', 'Kathmandu', 'Colombo', 'Ulaanbaatar', 'Astana', 'Tashkent', 'Baku', 'Tbilisi', 'Yerevan', 'Amman', 'Beirut', 'Muscat', 'Kuwait City', 'Thimphu', 'Male']
  ),
  p(
    'geo-16',
    'GEOGRAPHY',
    'Name a country whose flag contains the color green.',
    ['Brazil', 'Italy', 'Mexico', 'India', 'Saudi Arabia', 'Ireland'],
    ['Nigeria', 'Pakistan', 'Portugal', 'South Africa', 'Jamaica', 'Algeria', 'Iran', 'Bangladesh', 'Morocco'],
    ['Hungary', 'Bulgaria', 'Ethiopia', 'Kenya', 'Ghana', 'Senegal', 'Cameroon', 'Bolivia', 'Lithuania', 'Oman', 'Jordan', 'Kuwait', 'United Arab Emirates|UAE', 'Lebanon', 'Sri Lanka', 'Zambia', 'Zimbabwe']
  ),
  p(
    'geo-17',
    'GEOGRAPHY',
    'Give me a continent or ocean on Earth.',
    ['Asia', 'Europe', 'Africa', 'Pacific|Pacific Ocean', 'Atlantic|Atlantic Ocean'],
    ['North America', 'South America', 'Australia|Oceania', 'Antarctica', 'Indian|Indian Ocean'],
    ['Arctic|Arctic Ocean', 'Southern|Southern Ocean']
  ),
  p(
    'geo-18',
    'GEOGRAPHY',
    'Name a famous mountain or volcano.',
    ['Mount Everest|Everest', 'Mount Fuji|Fuji', 'Mount Apo|Apo', 'Mayon|Mayon Volcano', 'Taal|Taal Volcano'],
    ['Kilimanjaro|Mount Kilimanjaro', 'Pinatubo|Mount Pinatubo', 'Mount Olympus|Olympus', 'Vesuvius|Mount Vesuvius', 'K2', 'Matterhorn'],
    ['Mount Pulag|Pulag', 'Mount Kanlaon|Kanlaon', 'Mount Banahaw|Banahaw', 'Mount Makiling|Makiling', 'Denali|Mount McKinley', 'Mont Blanc', 'Aconcagua', 'Etna|Mount Etna', 'Krakatoa', 'Mauna Loa', 'Mount Rainier', 'Mount Sinai']
  ),
];
