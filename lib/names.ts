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
  "elegant", "boho", "frilly", "june",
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
Natalie|B|3|Latin|born at Christmas|classic
Madeline|B|3|French|from Magdala|classic elegant
Adeline|B|3|French|noble|vintage elegant
Jade|B|1|Spanish|the green stone|nature crisp modern
Melody|B|3|Greek|song|word soft
Summer|B|2|English|the summer season|nature word june
Emery|B|3|Germanic|industrious|unisex surname modern
Margaret|B|3|Greek|pearl|classic vintage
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
Esther|C|2|Persian|star|vintage classic
Tatum|C|2|English|Tata's homestead|unisex surname modern crisp
Presley|C|2|English|priest's meadow|unisex surname modern
Finley|C|2|Irish|fair warrior|unisex surname modern
Rowan|C|2|Irish|little red one; the rowan tree|unisex nature
Remi|C|2|French|oarsman|unisex modern nickname
Sawyer|C|2|English|woodcutter|unisex surname modern
Hadley|C|2|English|heather field|surname modern
Wren|C|1|English|the small songbird|nature crisp modern
Wrenley|C|2|American|wren meadow|modern surname nature
Oakley|C|2|English|oak meadow|unisex surname nature modern
Morgan|C|2|Welsh|sea-born|unisex surname classic
Juliette|C|3|French|youthful|elegant intl soft
Catalina|C|4|Spanish|pure|intl soft frilly
Magnolia|C|3|Latin|the magnolia tree|nature boho frilly
Olive|C|2|Latin|the olive tree|nature vintage
Freya|C|2|Norse|noble lady|mythic intl soft
Molly|C|2|Irish|pet form of Mary|nickname classic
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
Blake|C|1|English|dark; fair|unisex surname crisp modern
Collins|C|2|Irish|holly|unisex surname modern
Peyton|C|2|English|fighting man's estate|unisex surname modern
Taylor|C|2|English|tailor|unisex surname modern
Harlow|D|2|English|army hill|surname modern
Sydney|D|2|English|wide island|unisex surname classic
Vivienne|D|3|French|alive|elegant intl frilly
Daphne|D|2|Greek|laurel tree|mythic vintage nature
Tessa|D|2|Greek|harvester|classic soft nickname
Brynn|D|1|Welsh|hill|crisp modern
Lila|D|2|Arabic|night|soft classic crossover
Sutton|D|2|English|southern homestead|unisex surname modern
Lena|D|2|Greek|bright light|classic soft intl crossover
Maggie|D|2|Greek|pearl|nickname vintage
Nina|D|2|Spanish|little girl|classic soft intl crossover
Camille|D|2|French|attendant at a ritual|elegant intl classic
Teagan|D|2|Irish|little poet|unisex surname modern
Gemma|D|2|Italian|gem|intl crisp classic
Mabel|D|2|Latin|lovable|vintage
Dakota|D|3|Sioux|friend, ally|unisex modern
Poppy|D|2|Latin|the red flower|nature nickname boho
Evangeline|D|4|Greek|bearer of good news|frilly storybook elegant
Lola|D|2|Spanish|short for Dolores|nickname intl soft
Phoebe|D|2|Greek|bright|classic mythic
Haven|D|2|English|safe place|word modern
Elliott|D|3|English|the Lord is my God|unisex surname modern
Noelle|D|2|French|Christmas|elegant classic
Celeste|D|2|Latin|heavenly|elegant intl soft
Rory|D|2|Irish|red king|unisex nickname crisp
Miriam|D|3|Hebrew|wished-for child|classic vintage
Adelaide|D|3|Germanic|noble|vintage elegant frilly
Maisie|D|2|Scottish|pearl|nickname vintage
Thea|D|2|Greek|goddess|vintage crisp soft
Kate|D|1|Greek|pure|classic crisp nickname
Jane|D|1|Hebrew|God is gracious|classic crisp vintage
Amaya|D|3|Basque and Japanese|the end; night rain|intl soft modern
Alana|D|3|Irish and Hawaiian|harmony; awakening|soft intl classic
Lia|D|2|Italian|bearer of good news|soft intl crossover
Dahlia|D|2|Scandinavian|the dahlia flower|nature soft boho
Stevie|D|2|Greek|crown|unisex nickname modern
Scottie|D|2|Scottish|from Scotland|unisex nickname modern
Palmer|D|2|English|pilgrim|unisex surname modern
Navy|D|2|English|the deep blue|word modern crisp
Lennon|D|2|Irish|dear one|unisex surname modern
Elle|D|1|French|she|crisp elegant crossover
Lana|D|2|Irish and Slavic|little rock; light|soft classic crossover
Mae|D|1|English|the month of May; pearl|vintage crisp crossover june
Noa|D|2|Hebrew|movement|modern soft intl
Zara|D|2|Arabic|blooming flower|modern crisp intl
Mira|D|2|Latin and Sanskrit|wonderful; ocean|soft intl crisp
Nola|D|2|Irish|fair shoulder|soft vintage
Vera|D|2|Slavic|faith|vintage crisp intl
Willa|D|2|Germanic|resolute protection|vintage soft
Remy|D|2|French|oarsman|unisex modern nickname
Indie|D|2|English|independent|boho modern nickname
Clementine|D|3|Latin|merciful|vintage boho frilly
Colette|D|2|French|people of victory|elegant intl vintage
Esme|D|2|French|esteemed, loved|elegant intl storybook
Frances|D|2|Latin|from France|vintage classic
Frankie|D|2|Latin|free one|unisex nickname vintage
Heidi|D|2|German|noble|classic nickname intl
Hope|D|1|English|hope|word classic crisp
Joy|D|1|Latin|joy|word classic crisp
Kira|D|2|Russian and Japanese|ruler; glittering|modern intl crisp
Leona|D|3|Latin|lioness|vintage soft
Lucille|D|2|French|light|vintage elegant
Lyra|D|2|Greek|lyre; a constellation|mythic modern soft
Marley|D|2|English|pleasant meadow|unisex surname modern
Matilda|D|3|Germanic|mighty in battle|vintage storybook
Meadow|D|2|English|a grassy field|nature word boho
Ophelia|D|4|Greek|help|storybook frilly vintage
Paige|D|1|English|young attendant|classic crisp
Raya|D|2|Hebrew|friend|modern soft intl
Rosemary|D|3|Latin|dew of the sea|vintage nature
Rosie|D|2|English|rose|nickname vintage nature
Ruth|D|1|Hebrew|friend|vintage classic crisp
Sabrina|D|3|Celtic|from the River Severn|classic soft
Salem|D|2|Hebrew|peace|unisex modern word
Saylor|D|2|English|rope maker|modern surname
Selah|D|2|Hebrew|pause and reflect|modern soft word
Skye|D|1|Scottish|the Isle of Skye|nature crisp modern
Sylvia|D|3|Latin|from the forest|vintage classic nature
Talia|D|3|Hebrew|dew from heaven|soft intl modern
Theodora|D|4|Greek|gift of God|vintage frilly elegant
Winnie|D|2|Welsh|fair one|nickname vintage
Winter|D|2|English|the winter season|nature word modern
Zuri|D|2|Swahili|beautiful|modern intl crisp
Cleo|D|2|Greek|glory|crisp vintage mythic
Briar|D|2|English|a thorny patch|nature unisex modern
Blair|D|1|Scottish|plain, field|unisex surname crisp
Billie|D|2|English|resolute protection|unisex nickname vintage
Astrid|D|2|Norse|divinely beautiful|intl mythic crisp
Aurelia|D|4|Latin|golden|elegant frilly intl
Azalea|D|4|Greek|the azalea flower|nature frilly boho
Annie|D|2|Hebrew|grace|nickname classic crossover
Alma|D|2|Latin|nourishing soul|vintage intl soft
Aitana|D|3|Basque|glory|intl modern soft
Carmen|D|2|Latin|song|intl classic
Cecilia|D|4|Latin|patron saint of music|classic elegant frilly
Celine|D|2|French|heavenly|elegant intl crisp
Demi|D|2|French|half|modern nickname crisp
Dorothy|D|3|Greek|gift of God|vintage storybook
Edith|D|2|English|prosperous in war|vintage storybook
Eve|D|1|Hebrew|life|classic crisp
Evie|D|2|Hebrew|life|nickname soft
Faye|D|1|English|fairy|vintage crisp storybook
Felicity|D|4|Latin|good fortune|word elegant frilly
Gia|D|2|Italian|God is gracious|intl crisp modern crossover
Hallie|D|2|English|dweller at the hall|nickname modern
Harley|D|2|English|hare meadow|unisex surname modern
Hattie|D|2|English|home ruler|vintage nickname
Helena|D|3|Greek|bright light|classic elegant intl
Ivory|D|3|English|the creamy white|word modern
Jolene|D|2|American|pretty; God will add|vintage
Juliet|D|3|Latin|youthful|storybook elegant classic
Keira|D|2|Irish|little dark one|modern intl soft
Kora|D|2|Greek|maiden|modern crisp
Leighton|D|2|English|meadow town|unisex surname modern
Lennox|D|2|Scottish|elm grove|unisex surname modern
Liana|D|3|French|climbing vine|soft intl nature crossover
Logan|D|2|Scottish|little hollow|unisex surname modern
Lorelei|D|3|German|alluring rock|storybook mythic frilly
Maia|D|2|Greek|mother|mythic soft intl
Malia|D|3|Hawaiian|calm waters|intl soft modern
Marina|D|3|Latin|of the sea|classic intl nature soft
Myra|D|2|Greek|sweet-smelling oil|vintage soft
Nadia|D|3|Slavic|hope|intl soft classic
Nia|D|2|Welsh and Swahili|bright; purpose|crisp intl modern
Octavia|D|4|Latin|eighth|frilly mythic elegant
Shiloh|D|2|Hebrew|tranquil|unisex modern soft
Emerson|D|3|English|son of Emery|unisex surname modern
River|D|2|English|a flowing stream|unisex nature word
Phoenix|D|2|Greek|the reborn firebird|unisex mythic word
Kendall|D|2|English|valley of the River Kent|unisex surname modern
Cameron|D|3|Scottish|crooked nose|unisex surname classic
Hayden|D|2|English|hay valley|unisex surname modern
Sunny|E|2|English|bright, cheerful|word nickname boho june
Goldie|E|2|English|made of gold|vintage nickname
Birdie|E|2|English|little bird|vintage nickname nature
Marlowe|E|2|English|driftwood|unisex surname modern
Monroe|E|2|Scottish|mouth of the River Roe|unisex surname modern
Dylan|E|2|Welsh|son of the sea|unisex modern
Drew|E|1|Greek|strong|unisex crisp nickname
Ellis|E|2|Welsh|benevolent|unisex surname crisp
Mina|E|2|German and Persian|love; azure|soft intl crossover
Lina|E|2|Arabic and Latin|tender; graceful|soft intl crossover
Liv|E|1|Norse|life|crisp intl nickname
Tilly|E|2|Germanic|mighty in battle|nickname vintage
Romy|E|2|German|short for Rosemary|intl nickname crisp
Marigold|E|3|English|the golden flower|nature boho vintage
Odette|E|2|French|wealthy|elegant storybook intl
Elodie|E|3|French|foreign riches|elegant intl soft
Flora|E|2|Latin|flower|vintage nature
Florence|E|2|Latin|flourishing|vintage classic
Greta|E|2|German|pearl|intl vintage crisp
Gwen|E|1|Welsh|fair, blessed|crisp vintage nickname
Holland|E|2|Dutch|wooded land|unisex surname modern word
Laurel|E|2|Latin|the laurel tree|nature classic
Livia|E|3|Latin|olive; envious|classic soft intl
Louisa|E|3|Germanic|famous warrior|vintage storybook
Lottie|E|2|French|short for Charlotte|nickname vintage
Luella|E|3|English|famous warrior|vintage frilly
Maren|E|2|Latin|of the sea|modern soft intl nature
Mercy|E|2|English|compassion|word vintage
Merritt|E|2|English|boundary gate|unisex surname modern
Murphy|E|2|Irish|sea warrior|unisex surname modern
Nellie|E|2|English|bright light|nickname vintage
Opal|E|2|Sanskrit|the opal gemstone|vintage nature
Paloma|E|3|Spanish|dove|intl soft nature
Pearl|E|1|Latin|the pearl|vintage nature crisp
Penny|E|2|Greek|weaver|nickname vintage
Quincy|E|2|French|estate of the fifth son|unisex surname
Ramona|E|3|Spanish|wise protector|vintage intl
Rhea|E|2|Greek|flowing|mythic crisp soft
Robin|E|2|English|bright fame; the bird|unisex nature classic
Scout|E|1|English|one who listens|unisex word crisp storybook
Selene|E|2|Greek|moon|mythic soft elegant
Simone|E|2|French|one who hears|intl elegant classic
Soleil|E|2|French|sun|intl word soft june
Sol|E|1|Spanish|sun|crisp intl word june
Sunday|E|2|English|day of the sun|word boho
Sylvie|E|2|French|from the forest|intl nickname nature elegant
Tallulah|E|3|Choctaw|leaping water|boho frilly
Thalia|E|3|Greek|to blossom|mythic soft intl
Veda|E|2|Sanskrit|knowledge|intl crisp vintage
Vienna|E|3|Latin|the Austrian city|word soft modern
Zelda|E|2|German|gray battle maiden|vintage storybook
Zora|E|2|Slavic|dawn|intl crisp vintage
Yara|E|2|Arabic and Tupi|small butterfly; water lady|intl soft modern
Yuna|E|2|Japanese and Korean|kind; gentle|intl soft modern
Emi|E|2|Japanese|beautiful blessing|intl nickname crisp
Clover|E|2|English|the meadow flower|nature boho
Bellamy|E|3|French|fine friend|unisex surname modern
Baylor|E|2|English|one who delivers goods|unisex surname modern
Bennett|E|2|Latin|blessed|unisex surname
Arden|E|2|English|valley of the eagle|unisex surname nature
August|E|2|Latin|great, venerable|unisex word vintage june
Anya|E|2|Russian|grace|intl soft
Annika|E|3|Swedish|grace|intl crisp
Amelie|E|3|French|hardworking|intl elegant soft
Alessia|E|4|Italian|defender|intl soft frilly
Andie|E|2|Greek|brave|unisex nickname modern
Ainsley|E|2|Scottish|one's own meadow|surname modern
Campbell|E|2|Scottish|crooked mouth|unisex surname
Capri|E|2|Italian|the Italian island|word modern intl
Celia|E|3|Latin|heavenly|classic soft vintage
Darcy|E|2|Irish|dark one|unisex surname storybook
Della|E|2|German|noble|vintage soft nickname
Denver|E|2|English|green valley|unisex word modern
Elina|E|3|Greek|bright light|intl soft
Elora|E|3|Hebrew|God is my light|modern soft
Elowen|E|3|Cornish|elm tree|nature storybook boho
Emmeline|E|3|Germanic|work|vintage elegant frilly storybook
Emory|E|3|Germanic|industrious|unisex surname modern
Estelle|E|2|French|star|vintage elegant intl
Etta|E|2|English|ruler of the home|vintage nickname crisp
Fallon|E|2|Irish|leader|unisex surname modern
Halle|E|2|Norse|rock|modern crisp
Hana|E|2|Japanese and Arabic|flower; happiness|intl soft crisp
Honey|E|2|English|sweet nectar|word nickname boho
Ila|E|2|Sanskrit|earth|intl crisp soft
Indigo|E|3|Greek|the deep blue dye|unisex word boho
Jemma|E|2|Italian|gem|crisp classic
Jovie|E|2|Latin|joyful|modern nickname
Kenna|E|2|Scottish|born of fire|modern crisp
Lacey|E|2|French|from Lassy|classic nickname
Landry|E|2|French|ruler|unisex surname modern
Lara|E|2|Latin|protection|intl crisp classic
Lea|E|2|Hebrew|delicate|intl crisp soft crossover
Lenora|E|3|Greek|bright light|vintage frilly
Liora|E|3|Hebrew|my light|intl soft
Louise|E|2|Germanic|famous warrior|vintage classic
Mara|E|2|Hebrew|bitter; of the sea|crisp intl classic
Marceline|E|3|French|little warrior|vintage frilly elegant
Maxine|E|2|Latin|greatest|vintage
Mavis|E|2|French|songbird|vintage nature
Micah|E|2|Hebrew|who is like God|unisex modern
Miller|E|2|English|grain grinder|unisex surname modern
Naya|E|2|Arabic|new|modern soft intl
Persephone|E|4|Greek|bringer of spring|mythic frilly storybook
Sasha|E|2|Russian|defender|unisex intl nickname
Tru|E|1|English|true|word modern crisp
Vada|E|2|German|famous ruler|vintage crisp
Winona|E|3|Dakota|firstborn daughter|vintage soft
Dani|E|2|Hebrew|God is my judge|unisex nickname
Laken|E|2|English|from the lake|modern nature
Ocean|E|2|Greek|the sea|unisex nature word
Carter|E|2|English|cart driver|unisex surname modern
Hunter|E|2|English|one who hunts|unisex surname modern
Chandler|E|2|French|candle maker|unisex surname
Dallas|E|2|Scottish|meadow dwelling|unisex word
Ezra|E|2|Hebrew|help|unisex modern crisp
Emmy|E|2|Germanic|whole, universal|nickname modern
Noor|E|1|Arabic|light|intl crisp
Mei|F|1|Chinese|beautiful|crossover intl crisp
Lian|F|2|Chinese|lotus|crossover intl soft
Meilin|F|2|Chinese|beautiful jade|crossover intl soft
Jia|F|2|Chinese|good, home|crossover intl crisp
Lulu|F|2|Arabic and Chinese|pearl; dew|crossover nickname
Mai|F|1|Vietnamese and Japanese|apricot blossom; dance|crossover intl crisp
Juno|F|2|Latin|queen of the gods|june mythic crisp
Junia|F|3|Latin|born in June|june classic soft
Linnea|F|3|Swedish|the twinflower|intl nature soft
Tess|F|1|Greek|harvester|crisp nickname classic
Nell|F|1|English|bright light|crisp vintage nickname
Bea|F|1|Latin|she who brings joy|crisp vintage nickname
Lou|F|1|Germanic|famous warrior|unisex crisp nickname
Marin|F|2|Latin|of the sea|modern nature crisp
Calla|F|2|Greek|beautiful; the lily|nature soft
Ines|F|2|Spanish|pure|intl crisp elegant
Elin|F|2|Swedish|bright light|intl crisp soft
Linden|F|2|English|the linden tree|unisex nature surname
Lark|F|1|English|the songbird|nature crisp word
Fern|F|1|English|the woodland plant|nature vintage crisp
Greer|F|1|Scottish|watchful|unisex surname crisp
Hollis|F|2|English|near the holly trees|unisex surname nature
Ellery|F|3|English|island of elder trees|unisex surname soft
Marlo|F|2|English|driftwood|unisex modern crisp
Lake|F|1|English|a still body of water|unisex nature word crisp
Coco|F|2|French|a pet name|nickname intl
Elsa|F|2|Scandinavian|pledged to God|intl classic soft
Annabel|F|3|Scottish|lovable|classic storybook soft
Isadora|F|4|Greek|gift of Isis|frilly vintage storybook
Leonie|F|3|French|lioness|intl soft elegant
Tova|F|2|Hebrew|good|intl crisp
Zadie|F|2|Hebrew|princess|modern nickname
Lumi|F|2|Finnish|snow|intl crisp nature
Pippa|F|2|English|short for Philippa|nickname storybook
Petra|F|2|Greek|rock|intl crisp
Cassia|F|3|Greek|cinnamon|nature soft mythic
Delphine|F|2|French|dolphin; of Delphi|elegant intl
Blythe|F|1|English|happy, carefree|crisp word vintage
Bree|F|1|Irish|strength|crisp nickname modern
Shea|F|1|Irish|admirable|unisex crisp
Tenley|F|2|English|Tenna's meadow|modern surname
Wynn|F|1|Welsh|fair, blessed|unisex crisp
Jules|F|1|French|youthful|unisex nickname crisp
Leni|F|2|German|bright light|intl nickname crossover
Mika|F|2|Japanese and Hebrew|beautiful fragrance; who is like God|intl crisp
Sela|F|2|Hebrew|rock|crisp intl soft
Senna|F|2|Arabic|brightness|modern soft nature
Maris|F|2|Latin|of the sea|nature crisp classic
Georgie|F|2|Greek|farmer|unisex nickname
Lane|F|1|English|a narrow path|unisex surname crisp
Vale|F|1|English|valley|nature crisp word
Winslow|F|2|English|friend's hill|unisex surname
Wells|F|1|English|spring|unisex surname crisp
Posy|F|2|English|a small bouquet|nature nickname storybook
Oona|F|2|Irish|lamb|intl storybook
Romilly|F|3|French|from Romilly|storybook surname frilly
Solenne|F|2|French|solemn, dignified|intl elegant
Kit|F|1|English|pure|unisex crisp nickname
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
  ["Sophie|A|2|Greek|wisdom|classic soft nickname intl", 1],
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
