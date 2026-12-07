// The name pool. Sourced up front, then re-ranked by the taste engine as you play.
//
// Row format:  Name|band|syllables|origin|meaning|style tags
//
// Popularity bands (US Social Security data for babies born in 2025):
//   A = about #21-50     B = about #51-100    C = about #101-200
//   D = about #201-500   E = about #501-1000  F = outside the top 1,000
// Top-1,000 membership and the top 25 are exact. Bands inside the top 1,000
// are close estimates.

export type Band = "A" | "B" | "C" | "D" | "E" | "F";

export interface NameEntry {
  name: string;
  band: Band;
  syll: number;
  origin: string;
  meaning: string;
  tags: string[];
  ai?: boolean;
}

export const TAGS = [
  "modern", "classic", "vintage", "storybook", "nature", "surname", "unisex",
  "crossover", "intl", "soft", "crisp", "nickname", "word", "mythic",
  "elegant", "boho", "frilly", "june", "y2k",
] as const;

const RAW = `
Hazel|A|2|English|the hazel tree|nature vintage
Penelope|A|4|Greek|weaver|classic mythic frilly
Chloe|A|2|Greek|green shoot|classic soft
Ellie|A|2|English|short for Eleanor or Ellen|nickname soft
Lucy|A|2|Latin|light|classic nickname
Luna|A|2|Latin|moon|modern soft nature
Isla|A|2|Scottish|island|modern soft
Ivy|A|2|English|the climbing vine|nature crisp
Mila|A|2|Slavic|gracious, dear|modern soft crossover intl
Avery|A|3|English|ruler of the elves|unisex surname modern
Ella|A|2|English|fairy maiden|classic soft crossover
Willow|A|2|English|the willow tree|nature boho soft
Zoe|A|2|Greek|life|classic crisp
Stella|A|2|Latin|star|classic vintage
Grace|A|1|Latin|grace|classic word crisp
Emilia|A|4|Latin|eager|classic soft intl
Naomi|A|3|Hebrew|pleasantness|classic soft
Elena|A|3|Greek|bright light|classic soft intl
Maya|A|2|Sanskrit and Greek|illusion; mother|modern soft intl
Eloise|A|3|French|healthy, wide|vintage elegant
Nova|A|2|Latin|new|modern crisp word
Aria|A|3|Italian|air, melody|modern soft
Claire|B|1|French|clear, bright|classic crisp elegant
Ruby|B|2|Latin|the red gemstone|vintage nature nickname
Alice|B|2|Germanic|noble|classic vintage storybook
Sadie|B|2|Hebrew|princess|nickname vintage
Iris|B|2|Greek|rainbow|nature vintage mythic
Josephine|B|3|Hebrew|God will add|classic vintage elegant
Maeve|B|1|Irish|she who intoxicates|crisp mythic modern
Eva|B|2|Hebrew|life|classic soft intl
Lainey|B|2|English|bright light|modern nickname
Audrey|B|2|English|noble strength|classic elegant
Clara|B|2|Latin|clear, bright|classic vintage soft
Lucia|B|3|Latin|light|intl soft classic
Quinn|B|1|Irish|wise|unisex surname crisp modern
Kennedy|B|3|Irish|helmeted chief|unisex surname modern
Lydia|B|3|Greek|from Lydia|classic soft
Eden|B|2|Hebrew|delight|modern word unisex
Juniper|B|3|Latin|the evergreen shrub|nature boho june
Georgia|B|2|Greek|farmer|classic vintage
Amara|B|3|Igbo and Latin|grace; everlasting|modern soft intl
Millie|B|2|English|gentle strength|nickname vintage
Daisy|B|2|English|the day's eye flower|nature nickname vintage
Cora|B|2|Greek|maiden|vintage crisp
Josie|B|2|Hebrew|short for Josephine|nickname vintage
Vivian|B|3|Latin|alive|classic vintage
Everly|B|3|English|wild boar meadow|modern surname
Autumn|B|2|Latin|the fall season|nature word modern
Piper|B|2|English|pipe player|modern surname crisp
Ayla|B|2|Turkish and Hebrew|moonlight; oak tree|modern soft intl
Leilani|B|3|Hawaiian|heavenly flower|intl soft nature
Caroline|B|3|French|free woman|classic elegant
Adeline|B|3|French|noble|vintage elegant
Jade|B|1|Spanish|the green stone|nature crisp modern
Melody|B|3|Greek|song|word soft
Summer|B|2|English|the summer season|nature word june
Emery|B|3|Germanic|industrious|unisex surname modern
Valentina|B|4|Latin|strong, healthy|intl frilly soft
Liliana|B|4|Latin|lily|intl soft frilly
Bella|B|2|Italian|beautiful|nickname soft intl
Brooklyn|B|2|English|the New York borough|modern word
Savannah|B|3|Spanish|treeless plain|nature soft
Skylar|B|2|Dutch|scholar|modern unisex
Riley|B|2|Irish|courageous|unisex surname modern
Parker|C|2|English|park keeper|unisex surname modern crisp
Charlie|C|2|English|free one|unisex nickname
Sage|C|1|Latin|wise; the herb|nature unisex crisp word
Lyla|C|2|Arabic|night|modern soft
Athena|C|3|Greek|goddess of wisdom|mythic soft
Anna|C|2|Hebrew|grace|classic crossover soft
Rose|C|1|Latin|the rose|classic nature vintage crisp
Julia|C|3|Latin|youthful|classic soft
Reagan|C|2|Irish|little ruler|unisex surname modern
Blakely|C|2|English|dark meadow|modern surname
Tatum|C|2|English|Tata's homestead|unisex surname modern crisp
Presley|C|2|English|priest's meadow|unisex surname modern
Remi|C|2|French|oarsman|unisex modern nickname
Hadley|C|2|English|heather field|surname modern
Wren|C|1|English|the small songbird|nature crisp modern
Wrenley|C|2|American|wren meadow|modern surname nature
Oakley|C|2|English|oak meadow|unisex surname nature modern
Juliette|C|3|French|youthful|elegant intl soft
Catalina|C|4|Spanish|pure|intl soft frilly
Magnolia|C|3|Latin|the magnolia tree|nature boho frilly
Olive|C|2|Latin|the olive tree|nature vintage
Freya|C|2|Norse|noble lady|mythic intl soft
Ada|C|2|Germanic|noble|vintage crisp
Ember|C|2|English|glowing coal|modern word nature
Callie|C|2|Greek|beautiful|nickname modern
Alina|C|3|Slavic|bright, beautiful|intl soft
June|C|1|Latin|the month of June|june vintage crisp nature
Eliza|C|3|Hebrew|pledged to God|classic vintage
Aspen|C|2|English|the quaking tree|nature unisex modern
Rosalie|C|3|French|rose|vintage elegant soft
Arabella|C|4|Latin|yielding to prayer|frilly elegant storybook
Genevieve|C|3|French|woman of the family|elegant vintage frilly
Alaia|C|3|Basque|joyful|modern intl soft
Collins|C|2|Irish|holly|unisex surname modern
Peyton|C|2|English|fighting man's estate|unisex surname modern
Harlow|D|2|English|army hill|surname modern
Vivienne|D|3|French|alive|elegant intl frilly
Daphne|D|2|Greek|laurel tree|mythic vintage nature
Tessa|D|2|Greek|harvester|classic soft nickname
Brynn|D|1|Welsh|hill|crisp modern
Lila|D|2|Arabic|night|soft classic crossover
Sutton|D|2|English|southern homestead|unisex surname modern
Lena|D|2|Greek|bright light|classic soft intl crossover
Nina|D|2|Spanish|little girl|classic soft intl crossover
Camille|D|2|French|attendant at a ritual|elegant intl classic
Teagan|D|2|Irish|little poet|unisex surname modern
Gemma|D|2|Italian|gem|intl crisp classic
Dakota|D|3|Sioux|friend, ally|unisex modern
Poppy|D|2|Latin|the red flower|nature nickname boho
Lola|D|2|Spanish|short for Dolores|nickname intl soft
Phoebe|D|2|Greek|bright|classic mythic
Noelle|D|2|French|Christmas|elegant classic
Celeste|D|2|Latin|heavenly|elegant intl soft
Miriam|D|3|Hebrew|wished-for child|classic vintage
Adelaide|D|3|Germanic|noble|vintage elegant frilly
Thea|D|2|Greek|goddess|vintage crisp soft
Amaya|D|3|Basque and Japanese|the end; night rain|intl soft modern
Alana|D|3|Irish and Hawaiian|harmony; awakening|soft intl classic
Lia|D|2|Italian|bearer of good news|soft intl crossover
Dahlia|D|2|Scandinavian|the dahlia flower|nature soft boho
Stevie|D|2|Greek|crown|unisex nickname modern
Scottie|D|2|Scottish|from Scotland|unisex nickname modern
Palmer|D|2|English|pilgrim|unisex surname modern
Elle|D|1|French|she|crisp elegant crossover
Lana|D|2|Irish and Slavic|little rock; light|soft classic crossover
Mae|D|1|English|the month of May; pearl|vintage crisp crossover june
Noa|D|2|Hebrew|movement|modern soft intl
Zara|D|2|Arabic|blooming flower|modern crisp intl
Mira|D|2|Latin and Sanskrit|wonderful; ocean|soft intl crisp
Nola|D|2|Irish|fair shoulder|soft vintage
Vera|D|2|Slavic|faith|vintage crisp intl
Willa|D|2|Germanic|resolute protection|vintage soft
Indie|D|2|English|independent|boho modern nickname
Clementine|D|3|Latin|merciful|vintage boho frilly
Colette|D|2|French|people of victory|elegant intl vintage
Esme|D|2|French|esteemed, loved|elegant intl storybook
Frankie|D|2|Latin|free one|unisex nickname vintage
Hope|D|1|English|hope|word classic crisp
Joy|D|1|Latin|joy|word classic crisp
Kira|D|2|Russian and Japanese|ruler; glittering|modern intl crisp
Lyra|D|2|Greek|lyre; a constellation|mythic modern soft
Marley|D|2|English|pleasant meadow|unisex surname modern
Raya|D|2|Hebrew|friend|modern soft intl
Rosemary|D|3|Latin|dew of the sea|vintage nature
Rosie|D|2|English|rose|nickname vintage nature
Skye|D|1|Scottish|the Isle of Skye|nature crisp modern
Sylvia|D|3|Latin|from the forest|vintage classic nature
Talia|D|3|Hebrew|dew from heaven|soft intl modern
Zuri|D|2|Swahili|beautiful|modern intl crisp
Cleo|D|2|Greek|glory|crisp vintage mythic
Briar|D|2|English|a thorny patch|nature unisex modern
Blair|D|1|Scottish|plain, field|unisex surname crisp
Billie|D|2|English|resolute protection|unisex nickname vintage
Astrid|D|2|Norse|divinely beautiful|intl mythic crisp
Aurelia|D|4|Latin|golden|elegant frilly intl
Alma|D|2|Latin|nourishing soul|vintage intl soft
Aitana|D|3|Basque|glory|intl modern soft
Carmen|D|2|Latin|song|intl classic
Cecilia|D|4|Latin|patron saint of music|classic elegant frilly
Celine|D|2|French|heavenly|elegant intl crisp
Eve|D|1|Hebrew|life|classic crisp
Evie|D|2|Hebrew|life|nickname soft
Faye|D|1|English|fairy|vintage crisp storybook
Felicity|D|4|Latin|good fortune|word elegant frilly
Gia|D|2|Italian|God is gracious|intl crisp modern crossover
Hallie|D|2|English|dweller at the hall|nickname modern
Helena|D|3|Greek|bright light|classic elegant intl
Juliet|D|3|Latin|youthful|storybook elegant classic
Keira|D|2|Irish|little dark one|modern intl soft
Leighton|D|2|English|meadow town|unisex surname modern
Liana|D|3|French|climbing vine|soft intl nature crossover
Maia|D|2|Greek|mother|mythic soft intl
Malia|D|3|Hawaiian|calm waters|intl soft modern
Marina|D|3|Latin|of the sea|classic intl nature soft
Nadia|D|3|Slavic|hope|intl soft classic
Nia|D|2|Welsh and Swahili|bright; purpose|crisp intl modern
Shiloh|D|2|Hebrew|tranquil|unisex modern soft
Emerson|D|3|English|son of Emery|unisex surname modern
Kendall|D|2|English|valley of the River Kent|unisex surname modern
Marlowe|E|2|English|driftwood|unisex surname modern
Monroe|E|2|Scottish|mouth of the River Roe|unisex surname modern
Mina|E|2|German and Persian|love; azure|soft intl crossover
Lina|E|2|Arabic and Latin|tender; graceful|soft intl crossover
Liv|E|1|Norse|life|crisp intl nickname
Romy|E|2|German|short for Rosemary|intl nickname crisp
Elodie|E|3|French|foreign riches|elegant intl soft
Laurel|E|2|Latin|the laurel tree|nature classic
Livia|E|3|Latin|olive; envious|classic soft intl
Maren|E|2|Latin|of the sea|modern soft intl nature
Paloma|E|3|Spanish|dove|intl soft nature
Selene|E|2|Greek|moon|mythic soft elegant
Simone|E|2|French|one who hears|intl elegant classic
Sylvie|E|2|French|from the forest|intl nickname nature elegant
Thalia|E|3|Greek|to blossom|mythic soft intl
Vienna|E|3|Latin|the Austrian city|word soft modern
Yara|E|2|Arabic and Tupi|small butterfly; water lady|intl soft modern
Anya|E|2|Russian|grace|intl soft
Annika|E|3|Swedish|grace|intl crisp
Amelie|E|3|French|hardworking|intl elegant soft
Alessia|E|4|Italian|defender|intl soft frilly
Andie|E|2|Greek|brave|unisex nickname modern
Ainsley|E|2|Scottish|one's own meadow|surname modern
Celia|E|3|Latin|heavenly|classic soft vintage
Darcy|E|2|Irish|dark one|unisex surname storybook
Elina|E|3|Greek|bright light|intl soft
Elora|E|3|Hebrew|God is my light|modern soft
Hana|E|2|Japanese and Arabic|flower; happiness|intl soft crisp
Jemma|E|2|Italian|gem|crisp classic
Lara|E|2|Latin|protection|intl crisp classic
Lea|E|2|Hebrew|delicate|intl crisp soft crossover
Liora|E|3|Hebrew|my light|intl soft
Mara|E|2|Hebrew|bitter; of the sea|crisp intl classic
Naya|E|2|Arabic|new|modern soft intl
Sasha|E|2|Russian|defender|intl nickname
Emmy|E|2|Germanic|whole, universal|nickname modern
Noor|E|1|Arabic|light|intl crisp
Linnea|F|3|Swedish|the twinflower|intl nature soft
Tess|F|1|Greek|harvester|crisp nickname classic
Marin|F|2|Latin|of the sea|modern nature crisp
Calla|F|2|Greek|beautiful; the lily|nature soft
Ellery|F|3|English|island of elder trees|unisex surname soft
Elsa|F|2|Scandinavian|pledged to God|intl classic soft
Annabel|F|3|Scottish|lovable|classic storybook soft
Alexandra|C|4|Greek|defender|classic frilly
Anastasia|C|4|Greek|resurrection|classic frilly intl
Annabelle|D|3|English|lovable|classic soft frilly
Annalise|D|3|German|grace; pledged to God|intl soft elegant
Ariana|C|4|Italian|most holy|modern soft intl
Arielle|E|3|Hebrew|lion of God|soft elegant
Bianca|D|3|Italian|white|intl classic crisp
Brielle|C|2|French|God is my strength|modern soft
Carolina|D|4|Spanish|free woman|intl soft frilly
Daniela|D|3|Spanish|God is my judge|intl soft classic
Delaney|D|3|Irish|dark challenger|y2k surname
Delilah|B|3|Hebrew|delicate|modern soft
Elaina|D|3|Greek|bright light|soft modern
Elisa|E|3|Hebrew|pledged to God|intl soft classic
Elsie|D|2|Scottish|pledged to God|nickname vintage
Faith|D|1|English|faith|word classic crisp
Francesca|D|3|Italian|from France|intl elegant frilly
Gabriella|C|4|Hebrew|God is my strength|classic soft frilly intl
Giselle|D|2|French|pledge|elegant intl soft
Giuliana|D|4|Italian|youthful|intl frilly soft
Gracie|C|2|English|grace|nickname soft
Harmony|D|3|English|harmony|word soft
Isabel|C|3|Spanish|pledged to God|classic intl
Isabelle|C|3|French|pledged to God|classic elegant soft
Juliana|D|4|Latin|youthful|classic soft frilly intl
Laila|D|2|Arabic|night|soft intl modern
Leah|B|2|Hebrew|delicate|classic soft
Leila|D|2|Arabic|night|soft intl classic
Leia|D|2|Hebrew|delicate|modern soft
Lilah|D|2|Arabic|night|soft modern
Lillian|B|3|Latin|lily|classic vintage soft
Luciana|D|4|Latin|light|intl soft frilly
Mariana|D|4|Latin|of the sea|intl soft frilly
Mariella|E|4|Italian|star of the sea|intl soft frilly
Marisol|E|3|Spanish|sea and sun|intl soft
Melina|D|3|Greek|honey|intl soft
Milana|D|3|Slavic|gracious|intl soft modern
Milena|D|3|Slavic|gracious, dear|intl soft
Natalia|C|4|Latin|born at Christmas|intl soft classic
Noemi|E|3|Italian|pleasantness|intl soft
Paulina|E|3|Latin|small|intl soft classic
Renata|D|3|Latin|reborn|intl soft
Rosalia|D|4|Latin|rose|intl soft frilly
Samara|D|3|Hebrew|under God's rule|soft intl modern
Samira|D|3|Arabic|pleasant companion|intl soft
Scarlett|A|2|English|scarlet red|modern crisp
Selena|D|3|Greek|moon|soft intl
Seraphina|D|4|Hebrew|fiery one|frilly elegant storybook
Serena|D|3|Latin|calm|classic soft intl
Serenity|C|4|English|peaceful|word soft
Valeria|C|4|Latin|strength|intl soft frilly
Victoria|B|4|Latin|victory|classic frilly
Viviana|D|4|Latin|alive|intl soft frilly
Yasmin|E|2|Persian|the jasmine flower|intl soft
Zahra|E|2|Arabic|radiant, flower|intl soft
Zoey|B|2|Greek|life|modern crisp
Aubrey|B|2|French|elf ruler|modern y2k
Amira|D|3|Arabic|princess|intl soft modern
Amina|D|3|Arabic|trustworthy|intl soft
Amalia|D|4|Germanic|industrious|intl soft elegant
Adriana|D|4|Latin|from Hadria|intl soft classic
Alessandra|D|4|Italian|defender|intl frilly elegant
Antonella|D|4|Italian|priceless|intl frilly soft
Alaina|D|3|French|precious|soft modern
Ana|D|2|Spanish|grace|intl soft crossover classic
Corinne|E|2|French|maiden|elegant classic
Clare|E|1|Latin|clear, bright|classic crisp
Dalia|E|2|Arabic and Hebrew|gentle; branch|intl soft nature
Davina|E|3|Hebrew|beloved|soft intl
Layla|B|2|Arabic|night|modern soft intl
Kiara|D|3|Italian|bright, clear|modern soft intl
Kyra|E|2|Greek|lady|crisp modern
Kinsley|C|2|English|king's meadow|modern surname
Paisley|C|2|Scottish|church|modern word
London|D|2|English|the English capital|word modern
Raven|D|2|English|the black bird|nature word
Reina|E|2|Spanish|queen|intl soft
Tiana|D|3|Slavic|fairy queen|soft modern
Kamila|D|3|Arabic and Slavic|perfect|intl soft
Kailani|C|3|Hawaiian|sea and sky|intl soft nature
Nalani|D|3|Hawaiian|the heavens|intl soft
Imani|D|3|Swahili|faith|intl soft
Nyla|D|2|Arabic|winner|modern soft
Myla|D|2|English|merciful|modern soft
Aya|E|2|Japanese and Arabic|colorful; sign|intl crisp soft
Alia|E|3|Arabic|exalted|intl soft
Evelina|E|4|Latin|desired|soft frilly intl
Estella|E|3|Latin|star|soft vintage
Magdalena|E|4|Hebrew|from Magdala|intl frilly
Luisa|E|3|Spanish|famous warrior|intl soft
Gabriela|D|4|Spanish|God is my strength|intl soft frilly
Julieta|D|4|Spanish|youthful|intl soft frilly
`;

function parse(row: string): NameEntry {
  const [name, band, syll, origin, meaning, tags] = row.split("|");
  return { name, band: band as Band, syll: Number(syll), origin, meaning, tags: tags.split(" ") };
}

export const POOL: NameEntry[] = RAW.trim().split("\n").map(parse);

// Names from the starting profile that teach the engine but never appear as cards.
// Signal uses the same scale as the reaction buttons.
export const SEEDS: { entry: NameEntry; signal: number }[] = [
  ["Olivia|A|4|Latin|olive tree|classic soft", 1],
  ["Sophie|A|2|Greek|wisdom|classic soft intl", 1],
  ["Fiona|D|3|Gaelic|fair|storybook mythic", -1.6],
  ["Margot|D|2|French|pearl|storybook vintage elegant", -1.6],
  ["Lauren|D|2|Latin|laurel|momgen", -1.6],
  ["Jennifer|E|3|Cornish|fair one|momgen", -1.6],
  ["Melissa|E|3|Greek|honeybee|momgen", -1.6],
  ["Rebecca|D|3|Hebrew|to bind|momgen", -1.6],
  ["Reese|C|1|Welsh|ardor|unisex surname crisp modern", -0.6],
  ["Sloane|C|1|Irish|raider|surname crisp modern", -0.6],
  ["Kaia|D|2|Scandinavian|pure|modern soft intl", -0.6],
  ["Sienna|B|3|Italian|reddish brown|modern soft intl", -0.6],
].map(([row, signal]) => ({ entry: parse(row as string), signal: signal as number }));

// Never shown and never accepted from fresh ideas: the 2025 top 20 (plus close
// spellings), names ruled out in the starting profile, and names in the family.
export const BLOCKED = new Set(
  `olivia charlotte emma amelia sophia mia isabella evelyn sofia eliana ava eleanor violet
   ailany aurora harper elizabeth lily camila nora norah lilly lillie camilla evelynn elianna
   elliana isabela izabella ailani elisabeth eleanora
   sophie reese sloane sloan kaia kaya sienna siena fiona margot margo lauren jennifer melissa
   rebecca rebekah camden elyse elise jordan jordyn`.split(/\s+/),
);

export const BAND_LABEL: Record<Band, string> = {
  A: "Top 50",
  B: "Top 100",
  C: "Top 200",
  D: "Top 500",
  E: "Top 1,000",
  F: "Rare",
};
