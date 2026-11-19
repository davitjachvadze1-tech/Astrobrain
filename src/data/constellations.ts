export type SkySeason = 'all' | 'winter' | 'spring' | 'summer' | 'circumpolar';

export interface SkyStar {
  id: string;
  x: number; // 0..1000 sky projection coordinate
  y: number; // 0..620 sky projection coordinate
  magnitude: number; // Lower = brighter (e.g. 0.03 Vega, 3.2 faint)
  name?: string;
  tint?: 'blue' | 'white' | 'gold' | 'amber';
}

export interface ConstellationData {
  id: string;
  nameKa: string;
  nameLat: string;
  abbreviation: string;
  season: Exclude<SkySeason, 'all'>;
  seasonLabel: string;
  brightestStar: string;
  distanceNote: string;
  stars: SkyStar[];
  lines: [number, number][]; // Pairs of indices into `stars`
  labelPos: { x: number; y: number };
  summary: string;
  facts: string[];
  mythology: string;
}

export const SKY_SEASON_FILTERS: { id: SkySeason; label: string }[] = [
  { id: 'all', label: 'ყველა' },
  { id: 'circumpolar', label: 'მუდმივად ხილული' },
  { id: 'winter', label: 'ზამთარი' },
  { id: 'spring', label: 'გაზაფხული' },
  { id: 'summer', label: 'ზაფხული' },
];

export const CONSTELLATIONS: ConstellationData[] = [
  {
    id: 'ursa-major',
    nameKa: 'დიდი დათვი',
    nameLat: 'Ursa Major',
    abbreviation: 'UMa',
    season: 'circumpolar',
    seasonLabel: 'მუდმივად ხილული',
    brightestStar: 'ალიოთი (1.77 mag)',
    distanceNote: '81 სინათლის წელი (ალიოთი)',
    labelPos: { x: 255, y: 112 },
    stars: [
      { id: 'uma-0', x: 165, y: 145, magnitude: 1.85, name: 'ალკაიდი', tint: 'blue' },
      { id: 'uma-1', x: 210, y: 155, magnitude: 2.23, name: 'მიცარი', tint: 'white' },
      { id: 'uma-2', x: 248, y: 168, magnitude: 1.77, name: 'ალიოთი', tint: 'white' },
      { id: 'uma-3', x: 288, y: 185, magnitude: 3.31, name: 'მეგრეცი', tint: 'white' },
      { id: 'uma-4', x: 295, y: 232, magnitude: 2.44, name: 'ფეკდა', tint: 'white' },
      { id: 'uma-5', x: 355, y: 236, magnitude: 2.37, name: 'მერაკი', tint: 'white' },
      { id: 'uma-6', x: 365, y: 178, magnitude: 1.79, name: 'დუბჰე', tint: 'gold' },
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 3],
    ],
    summary: 'ჩრდილოეთ ცის ყველაზე ცნობილი თანავარსკვლავედი შვიდი მკვეთრი ვარსკვლავით.',
    facts: [
      '„დიდი ჩამჩის“ წინა ორი ვარსკვლავი, დუბჰე და მერაკი, პირდაპირ პოლარულ ვარსკვლავზე მიუთითებს.',
      'მიცარი და ალკორი ქმნიან ცნობილ ოპტიკურ წყვილს, რომლის გარჩევა შეუიარაღებელი თვალითაც შესაძლებელია.',
      'ფართობით იგი ცის სფეროზე სიდიდით მესამე თანავარსკვლავედია 88 ოფიციალურ თანავარსკვლავედს შორის.',
    ],
    mythology:
      'ბერძნულ მითოლოგიაში კალისტო ეჭვიანმა ჰერამ დათვად აქცია, ხოლო ზევსმა იგი შვილთან, არკასთან ერთად ცაზე აიყვანა დიდი და მცირე დათვის სახით, რათა მონადირეებისგან დაეცვა.',
  },
  {
    id: 'cassiopeia',
    nameKa: 'კასიოპეა',
    nameLat: 'Cassiopeia',
    abbreviation: 'Cas',
    season: 'circumpolar',
    seasonLabel: 'მუდმივად ხილული',
    brightestStar: 'შედარი (2.23 mag)',
    distanceNote: '228 სინათლის წელი (შედარი)',
    labelPos: { x: 525, y: 82 },
    stars: [
      { id: 'cas-0', x: 465, y: 112, magnitude: 2.27, name: 'კაფი', tint: 'white' },
      { id: 'cas-1', x: 498, y: 152, magnitude: 2.23, name: 'შედარი', tint: 'gold' },
      { id: 'cas-2', x: 532, y: 120, magnitude: 2.47, name: 'გამა კასიოპეა', tint: 'blue' },
      { id: 'cas-3', x: 568, y: 158, magnitude: 2.68, name: 'რუკბაჰი', tint: 'white' },
      { id: 'cas-4', x: 602, y: 116, magnitude: 3.37, name: 'სეგინი', tint: 'blue' },
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
    ],
    summary: 'W ან M ფორმის ადვილად ამოსაცნობი თანავარსკვლავედი ირმის ნახტომის ფონზე.',
    facts: [
      'მისი ხუთი მთავარი ვარსკვლავი ჩრდილოეთ ცაზე მკაფიო ლათინურ W ფიგურას ქმნის.',
      '1572 წელს ასტრონომმა ტიხო ბრაჰემ სწორედ კასიოპეაში დააფიქსირა კაშკაშა სუპერნოვა.',
      'თანავარსკვლავედი ირმის ნახტომის სიბრტყეში გადის და მდიდარია ღია ვარსკვლავთგროვებით.',
    ],
    mythology:
      'ეთიოპიის ამაყმა დედოფალმა კასიოპეამ დაიტრაბახა, რომ ზღვის ნიმფებზე მშვენიერი იყო. სასჯელად იგი ცაზე ტახტზე მიჯაჭვული განთავსდა და ჩრდილოეთ პოლუსის გარშემო ბრუნვისას პერიოდულად თავდაყირა ეკიდება.',
  },
  {
    id: 'cygnus',
    nameKa: 'გედი',
    nameLat: 'Cygnus',
    abbreviation: 'Cyg',
    season: 'summer',
    seasonLabel: 'ზაფხული',
    brightestStar: 'დენები (1.25 mag)',
    distanceNote: '2,600 სინათლის წელი (დენები)',
    labelPos: { x: 765, y: 108 },
    stars: [
      { id: 'cyg-0', x: 755, y: 132, magnitude: 1.25, name: 'დენები', tint: 'blue' },
      { id: 'cyg-1', x: 785, y: 185, magnitude: 2.20, name: 'სადრი', tint: 'white' },
      { id: 'cyg-2', x: 830, y: 268, magnitude: 3.08, name: 'ალბირეო', tint: 'gold' },
      { id: 'cyg-3', x: 722, y: 222, magnitude: 2.87, name: 'ფავარისი', tint: 'blue' },
      { id: 'cyg-4', x: 846, y: 148, magnitude: 2.46, name: 'გიენაჰი', tint: 'gold' },
    ],
    lines: [
      [0, 1],
      [1, 2],
      [3, 1],
      [1, 4],
    ],
    summary: 'ირმის ნახტომის გასწვრივ გაშლილი „ჩრდილოეთის ჯვარი“ კაშკაშა დენებით.',
    facts: [
      'დენები ერთ-ერთი ყველაზე კაშკაშა და შორეული პირველი სიდიდის ვარსკვლავია, დაახლოებით 200,000-ჯერ უფრო ნათელი, ვიდრე მზე.',
      'ალბირეო ტელესკოპში ჩანს როგორც ულამაზესი ფერადი ორმაგი ვარსკვლავი: ოქროსფერი და ცისფერი კომპონენტებით.',
      'ამ თანავარსკვლავედში მდებარეობს Cygnus X-1, ერთ-ერთი პირველი დადასტურებული ვარსკვლავური შავი ხვრელი.',
    ],
    mythology:
      'ბერძნული მითების მიხედვით, გედი განასახიერებს ორფეოსს, რომელიც სიკვდილის შემდეგ გედად გადაიქცა და საკუთარი ლირის გვერდით დაფრინავს ირმის ნახტომზე.',
  },
  {
    id: 'lyra',
    nameKa: 'ლირა',
    nameLat: 'Lyra',
    abbreviation: 'Lyr',
    season: 'summer',
    seasonLabel: 'ზაფხული',
    brightestStar: 'ვეგა (0.03 mag)',
    distanceNote: '25 სინათლის წელი (ვეგა)',
    labelPos: { x: 642, y: 225 },
    stars: [
      { id: 'lyr-0', x: 635, y: 258, magnitude: 0.03, name: 'ვეგა', tint: 'blue' },
      { id: 'lyr-1', x: 668, y: 274, magnitude: 3.52, name: 'შელიაკი', tint: 'blue' },
      { id: 'lyr-2', x: 678, y: 312, magnitude: 3.24, name: 'სულაფატი', tint: 'blue' },
      { id: 'lyr-3', x: 644, y: 318, magnitude: 4.30, name: 'დელტა ლირა', tint: 'amber' },
      { id: 'lyr-4', x: 638, y: 282, magnitude: 4.34, name: 'ძეტა ლირა', tint: 'white' },
    ],
    lines: [
      [0, 4],
      [4, 1],
      [1, 2],
      [2, 3],
      [3, 4],
    ],
    summary: 'პატარა, მაგრამ მკვეთრი თანავარსკვლავედი ცის ერთ-ერთი უკაშკაშესი ვარსკვლავით, ვეგათი.',
    facts: [
      'ვეგა ცის მეხუთე ყველაზე კაშკაშა ვარსკვლავია და დენებთან და ალტაირთან ერთად „ზაფხულის სამკუთხედს“ ქმნის.',
      'დედამიწის ღერძის პრეცესიის გამო დაახლოებით 12,000 წლის შემდეგ ჩრდილოეთის პოლარული ვარსკვლავი სწორედ ვეგა გახდება.',
      'ლირაში მდებარეობს ცნობილი რგოლის ნისლეული (M57), მომაკვდავი ვარსკვლავის მანათობელი გაზოვანი გარსი.',
    ],
    mythology:
      'ლირა მუსიკოს ორფეოსის ჯადოსნური საკრავია, რომელიც ჰერმესმა შექმნა და აპოლონმა აჩუქა. მისი მელოდიით ორფეოსი ქვებსაც კი აცოცხლებდა.',
  },
  {
    id: 'orion',
    nameKa: 'ორიონი',
    nameLat: 'Orion',
    abbreviation: 'Ori',
    season: 'winter',
    seasonLabel: 'ზამთარი',
    brightestStar: 'რიგელი (0.13 mag)',
    distanceNote: '860 სინათლის წელი (რიგელი)',
    labelPos: { x: 165, y: 312 },
    stars: [
      { id: 'ori-0', x: 132, y: 356, magnitude: 0.42, name: 'ბეტელგეიზე', tint: 'amber' },
      { id: 'ori-1', x: 204, y: 364, magnitude: 1.64, name: 'ბელატრიქსი', tint: 'blue' },
      { id: 'ori-2', x: 152, y: 422, magnitude: 1.77, name: 'ალნიტაკი', tint: 'blue' },
      { id: 'ori-3', x: 170, y: 416, magnitude: 1.69, name: 'ალნილამი', tint: 'blue' },
      { id: 'ori-4', x: 188, y: 410, magnitude: 2.23, name: 'მინტაკა', tint: 'blue' },
      { id: 'ori-5', x: 138, y: 488, magnitude: 2.09, name: 'საიფი', tint: 'blue' },
      { id: 'ori-6', x: 212, y: 478, magnitude: 0.13, name: 'რიგელი', tint: 'blue' },
    ],
    lines: [
      [0, 1],
      [0, 2],
      [1, 4],
      [2, 3],
      [3, 4],
      [2, 5],
      [4, 6],
      [5, 6],
    ],
    summary: 'ზამთრის ცის დიდებული მონადირე სამი ვარსკვლავის სწორი სარტყლითა და ორიონის ნისლეულით.',
    facts: [
      'ორიონის სარტყელი სამი ცისფერი ზეგიგანტისგან შედგება: ალნიტაკი, ალნილამი და მინტაკა.',
      'მხრის ნაწილში მდებარე ბეტელგეიზე წითელი ზეგიგანტია, ხოლო ფეხის ნაწილში მდებარე რიგელი კაშკაშა ცისფერი ზეგიგანტია.',
      'სარტყლის ქვემოთ, ხმლის რეგიონში შეუიარაღებელი თვალითაც ჩანს ორიონის დიდი ნისლეული (M42), სადაც ახალი ვარსკვლავები იბადება.',
    ],
    mythology:
      'ძველბერძნული მითოლოგიის გიგანტი მონადირე ორიონი არტემიდას მოკავშირე იყო. მას შემდეგ, რაც მორიელმა უკბინა, ზევსმა ორივე ცაზე განათავსა სხვადასხვა მხარეს, რათა ისინი ერთდროულად არასოდეს ამოვიდნენ ჰორიზონტზე.',
  },
  {
    id: 'taurus',
    nameKa: 'კურო',
    nameLat: 'Taurus',
    abbreviation: 'Tau',
    season: 'winter',
    seasonLabel: 'ზამთარი',
    brightestStar: 'ალდებარანი (0.86 mag)',
    distanceNote: '65 სინათლის წელი (ალდებარანი)',
    labelPos: { x: 330, y: 315 },
    stars: [
      { id: 'tau-0', x: 325, y: 382, magnitude: 0.86, name: 'ალდებარანი', tint: 'amber' },
      { id: 'tau-1', x: 344, y: 396, magnitude: 3.53, name: 'ჰიადები', tint: 'gold' },
      { id: 'tau-2', x: 364, y: 388, magnitude: 3.65, name: 'გამა კურო', tint: 'gold' },
      { id: 'tau-3', x: 356, y: 366, magnitude: 3.54, name: 'აინი', tint: 'gold' },
      { id: 'tau-4', x: 282, y: 332, magnitude: 1.65, name: 'ელნათი', tint: 'blue' },
      { id: 'tau-5', x: 294, y: 410, magnitude: 3.00, name: 'ტიანგუანი', tint: 'blue' },
      { id: 'tau-6', x: 392, y: 338, magnitude: 2.87, name: 'ალციონე (პლეადები)', tint: 'blue' },
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 3],
      [0, 5],
      [3, 4],
      [2, 6],
    ],
    summary: 'ზამთრის ცის ძველი თანავარსკვლავედი წითელი გიგანტი ალდებარანითა და პლეადების გროვით.',
    facts: [
      'კუროში მდებარეობს ორი ყველაზე ცნობილი ღია ვარსკვლავთგროვა: ჰიადები და პლეადები (ქართულად „ხომლი“).',
      'ნარინჯისფერი გიგანტი ალდებარანი დედამიწიდან 65 სინათლის წელშია და მზეზე დაახლოებით 44-ჯერ დიდია.',
      'აქვე მდებარეობს კიბოს ნისლეული (M1), 1054 წელს აფეთქებული სუპერნოვას ნარჩენი.',
    ],
    mythology:
      'ზევსმა ფინიკიელი პრინცესა ევროპას მოსახიბლად თავი ქათქათა თეთრ ხარად გადააქცია, ზურგზე შეისვა იგი და ხმელთაშუა ზღვით კუნძულ კრეტამდე გადაიყვანა.',
  },
  {
    id: 'leo',
    nameKa: 'ლომი',
    nameLat: 'Leo',
    abbreviation: 'Leo',
    season: 'spring',
    seasonLabel: 'გაზაფხული',
    brightestStar: 'რეგულუსი (1.35 mag)',
    distanceNote: '79 სინათლის წელი (რეგულუსი)',
    labelPos: { x: 472, y: 312 },
    stars: [
      { id: 'leo-0', x: 452, y: 432, magnitude: 1.35, name: 'რეგულუსი', tint: 'blue' },
      { id: 'leo-1', x: 446, y: 392, magnitude: 3.49, name: 'ეტა ლომი', tint: 'white' },
      { id: 'leo-2', x: 462, y: 358, magnitude: 2.08, name: 'ალგიება', tint: 'gold' },
      { id: 'leo-3', x: 485, y: 336, magnitude: 3.44, name: 'ადაფერა', tint: 'white' },
      { id: 'leo-4', x: 512, y: 344, magnitude: 2.98, name: 'რაზალასი', tint: 'gold' },
      { id: 'leo-5', x: 536, y: 396, magnitude: 2.56, name: 'ზოსმა', tint: 'white' },
      { id: 'leo-6', x: 576, y: 416, magnitude: 2.13, name: 'დენებოლა', tint: 'blue' },
      { id: 'leo-7', x: 528, y: 442, magnitude: 3.33, name: 'შერტანი', tint: 'white' },
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [2, 5],
      [5, 6],
      [6, 7],
      [7, 0],
    ],
    summary: 'გაზაფხულის ღამის ცის მთავარი თანავარსკვლავედი „ნამგლის“ ასტერიზმითა და რეგულუსით.',
    facts: [
      'ლომის წინა ვარსკვლავები შებრუნებული კითხვის ნიშნის ფორმის „ნამგლის“ ასტერიზმს ქმნის.',
      'ყოველ ნოემბერში დედამიწა კვეთს კომეტა Tempel-Tuttle-ის მტვრის კვალს, რაც ლომის მიმართულებიდან ლეონიდების მეტეორთა წვიმას იწვევს.',
      'რეგულუსი სწრაფად მბრუნავი ვარსკვლავია და ეკვატორთან შედარებით პოლუსებზე შესამჩნევად შებრტყელებულია.',
    ],
    mythology:
      'ლომი განასახიერებს უძლეველ ნემეის ლომს, რომლის ტყავსაც იარაღი არ ეკარებოდა. ჰერაკლემ იგი თორმეტი გმირობიდან პირველ დავალებად დაამარცხა, რის შემდეგაც ზევსმა ლომი ცაზე უკვდავყო.',
  },
  {
    id: 'scorpius',
    nameKa: 'მორიელი',
    nameLat: 'Scorpius',
    abbreviation: 'Sco',
    season: 'summer',
    seasonLabel: 'ზაფხული',
    brightestStar: 'ანტარესი (0.96 mag)',
    distanceNote: '550 სინათლის წელი (ანტარესი)',
    labelPos: { x: 805, y: 372 },
    stars: [
      { id: 'sco-0', x: 752, y: 412, magnitude: 2.32, name: 'ძუბა', tint: 'blue' },
      { id: 'sco-1', x: 762, y: 386, magnitude: 2.62, name: 'აკრაბი', tint: 'blue' },
      { id: 'sco-2', x: 758, y: 438, magnitude: 2.89, name: 'ალნიათი', tint: 'blue' },
      { id: 'sco-3', x: 792, y: 430, magnitude: 0.96, name: 'ანტარესი', tint: 'amber' },
      { id: 'sco-4', x: 816, y: 472, magnitude: 2.29, name: 'ლარავაგი', tint: 'gold' },
      { id: 'sco-5', x: 822, y: 518, magnitude: 1.87, name: 'სარგასი', tint: 'gold' },
      { id: 'sco-6', x: 862, y: 526, magnitude: 1.62, name: 'შაულა', tint: 'blue' },
      { id: 'sco-7', x: 874, y: 505, magnitude: 2.69, name: 'ლესატი', tint: 'blue' },
    ],
    lines: [
      [1, 0],
      [0, 2],
      [0, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 7],
    ],
    summary: 'ირმის ნახტომის ცენტრთან მდებარე თანავარსკვლავედი წითელი ზეგიგანტი ანტარესით.',
    facts: [
      'სახელი „ანტარესი“ ბერძნულად ნიშნავს „მარსის მეტოქეს“, რადგან მისი მოწითალო ფერი პლანეტა მარსს მოგვაგონებს.',
      'ანტარესი იმდენად დიდი წითელი ზეგიგანტია, რომ მზის ადგილას მისი ზედაპირი მარსის ორბიტას გადაფარავდა.',
      'მორიელის მოხრილი კუდი პირდაპირ ირმის ნახტომის ყველაზე მკვრივ ცენტრალურ ზოლს უყურებს.',
    ],
    mythology:
      'მითის მიხედვით, ქალღმერთმა გეამ (ან არტემიდამ) გიგანტური მორიელი გაგზავნა მონადირე ორიონის დასამარცხებლად. ისინი ცის საპირისპირო ნახევარსფეროებზე მოათავსეს: როცა მორიელი ამოდის, ორიონი ჩადის.',
  },
];

export interface BackgroundStar {
  x: number;
  y: number;
  r: number;
  opacity: number;
  color: string;
}

// Deterministic pseudo-random field stars for the celestial dome
export const BACKGROUND_STARS: BackgroundStar[] = Array.from({ length: 165 }, (_, i) => {
  const seedA = Math.sin(i * 12.9898 + 4.1414) * 43758.5453;
  const seedB = Math.sin(i * 78.233 + 1.732) * 24634.6345;
  const fracA = seedA - Math.floor(seedA);
  const fracB = seedB - Math.floor(seedB);
  const palette = ['#F5F7FF', '#CFE0FF', '#E2D9FF', '#FFE9C8'];

  return {
    x: Math.round(fracA * 980 + 10),
    y: Math.round(fracB * 596 + 12),
    r: i % 11 === 0 ? 1.55 : i % 3 === 0 ? 1.15 : 0.8,
    opacity: Number((0.25 + ((i * 17) % 60) / 100).toFixed(2)),
    color: palette[i % palette.length],
  };
});
