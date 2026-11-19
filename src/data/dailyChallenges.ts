export interface DailyChallengeItem {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
  xpReward: number;
}

export const DAILY_CHALLENGES: DailyChallengeItem[] = [
  {
    id: 'dc-1',
    question: 'მზის სისტემის რომელი პლანეტა ბრუნავს საათის ისრის მიმართულებით (უკუღმა)?',
    options: ['მარსი', 'ვენერა', 'მერკური', 'იუპიტერი'],
    correctIndex: 1,
    explanation: 'ვენერა (და ურანი) ბრუნავს საპირისპირო მიმართულებით, რის გამოც იქ მზე დასავლეთიდან ამოდის.',
    xpReward: 25,
  },
  {
    id: 'dc-2',
    question: 'დაახლოებით რამდენ წუთში აღწევს მზის სინათლე დედამიწამდე?',
    options: ['8 წუთში', '45 წამში', '2 საათში', '1 დღეში'],
    correctIndex: 0,
    explanation: 'მზესა და დედამიწას შორის 150 მილიონ კმ მანძილს სინათლე 8 წუთსა და 20 წამში ფარავს.',
    xpReward: 25,
  },
  {
    id: 'dc-3',
    question: 'რომელი ვარსკვლავი მიუთითებს ჩრდილოეთის მიმართულებას ღამის ცაზე?',
    options: ['სირიუსი', 'ვეგა', 'პოლარისი', 'ბეტელგეიზე'],
    correctIndex: 2,
    explanation: 'პოლარისი (ჩრდილოეთის ვარსკვლავი) პატარა დათვის თანავარსკვლავედში მდებარეობს.',
    xpReward: 25,
  },
  {
    id: 'dc-4',
    question: 'რა სიმაღლეზე ბრუნავს საერთაშორისო კოსმოსური სადგური (ISS) დედამიწის გარშემო?',
    options: ['40 კმ', '400 კმ', '12,000 კმ', '384,000 კმ'],
    correctIndex: 1,
    explanation: 'ISS დაახლოებით 400–420 კილომეტრის სიმაღლეზე დაბალ ორბიტაზე მოძრაობს 27,600 კმ/სთ სიჩქარით.',
    xpReward: 25,
  },
  {
    id: 'dc-5',
    question: 'მზის სისტემის რომელ ციურ სხეულზე მდებარეობს უმაღლესი მთა ოლიმპუს მონსი?',
    options: ['მთვარეზე', 'მარსზე', 'ვენერაზე', 'იუპიტერის მთვარე იოზე'],
    correctIndex: 1,
    explanation: 'მარსის ფარისებრი ვულკანი ოლიმპუს მონსი 21.9 კმ სიმაღლისაა, რაც ევერესტზე თითქმის 2.5-ჯერ მაღალია.',
    xpReward: 25,
  },
  {
    id: 'dc-6',
    question: 'რომელია მზესთან ყველაზე ახლოს მდებარე გალაქტიკური მეზობელი დიდი სპირალური გალაქტიკა?',
    options: ['ანდრომედა', 'სომბრერო', 'მორევი', 'სამკუთხედი'],
    correctIndex: 0,
    explanation: 'ანდრომედას გალაქტიკა (M31) ჩვენგან დაახლოებით 2.5 მილიონი სინათლის წლის მანძილზეა.',
    xpReward: 25,
  },
  {
    id: 'dc-7',
    question: 'რა ქმნის კომეტის მანათობელ კუდს მზესთან მიახლოებისას?',
    options: ['ვულკანური ამოფრქვევა', 'ყინულის აორთქლება და მზის ქარი', 'ატმოსფერული ელვა', 'მტვრის მაგნიტური ველი'],
    correctIndex: 1,
    explanation: 'მზის სითბო ყინულს აორთქლებს, მზის ქარი კი გაზსა და მტვერს მზის საპირისპირო მხარეს ჭიმავს.',
    xpReward: 25,
  },
  {
    id: 'dc-8',
    question: 'რომელი პლანეტაა ყველაზე ცხელი მზის სისტემაში სქელი სათბურის ატმოსფეროს გამო?',
    options: ['მერკური', 'ვენერა', 'მარსი', 'იუპიტერი'],
    correctIndex: 1,
    explanation: 'მიუხედავად იმისა, რომ მერკური მზესთან უფრო ახლოსაა, ვენერაზე 465°C-მდე ტემპერატურაა.',
    xpReward: 25,
  },
];

export function getTodaysDailyChallenge(dateKey: string): DailyChallengeItem {
  let hash = 0;
  for (let i = 0; i < dateKey.length; i++) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0;
  }
  return DAILY_CHALLENGES[hash % DAILY_CHALLENGES.length];
}
