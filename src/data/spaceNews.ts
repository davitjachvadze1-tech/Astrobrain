export type SpaceNewsCategory =
  | 'planet'
  | 'star'
  | 'mission'
  | 'discovery'
  | 'astronaut'
  | 'galaxy';

export interface SpaceNewsItem {
  id: string;
  title: string;
  summary: string;
  category: SpaceNewsCategory;
  funFact: string;
  image?: string;
  sourceUrl?: string;
  sourceTitle?: string;
}

export const SPACE_NEWS_CATEGORY_LABELS: Record<SpaceNewsCategory, string> = {
  planet: 'პლანეტა',
  star: 'ვარსკვლავი',
  mission: 'მისია',
  discovery: 'აღმოჩენა',
  astronaut: 'ასტრონავტი',
  galaxy: 'გალაქტიკა',
};

export const STATIC_SPACE_NEWS: SpaceNewsItem[] = [
  {
    id: 'static-news-mars',
    title: 'მარსზე უძველესი წყლის კვალი',
    summary:
      'NASA-ს მარსმავალმა Perseverance-მა ჯეზეროს კრატერში შეისწავლა ქანები, რომლებიც მილიარდობით წლის წინ ტბისა და მდინარის დელტის არსებობაზე მიუთითებს. ეს კვლევა მეცნიერებს ეხმარება გაარკვიონ, ჰქონდა თუ არა წითელ პლანეტას წარსულში სიცოცხლისთვის ხელსაყრელი პირობები.',
    category: 'discovery',
    funFact: 'მარსზე დღესაც არსებობს წყალი ყინულის სახით პოლარულ ქუდებსა და ნიადაგის ქვედა ფენებში!',
    image: '/img/topic-mars.webp',
  },
  {
    id: 'static-news-jwst',
    title: 'ჯეიმს უების ტელესკოპის აღმოჩენები',
    summary:
      'ჯეიმს უების კოსმოსურმა ტელესკოპმა დააფიქსირა უძველესი გალაქტიკები, რომელთა სინათლეც ჩვენამდე 13 მილიარდ წელზე მეტი ხნის განმავლობაში მოდიოდა. ინფრაწითელი დაკვირვებები გვიჩვენებს, როგორ ყალიბდებოდა პირველი ვარსკვლავები დიდი აფეთქების შემდეგ.',
    category: 'discovery',
    funFact: 'ჯეიმს უების ტელესკოპი დედამიწიდან დაახლოებით 1.5 მილიონ კილომეტრში, L2 წერტილთან მოძრაობს!',
    image: '/img/category-telescope.webp',
  },
  {
    id: 'static-news-starship',
    title: 'SpaceX Starship-ის საცდელი ფრენა',
    summary:
      'SpaceX-ის მრავალჯერადი მძიმე სარაკეტო სისტემა Starship განაგრძობს საცდელ ფრენებს ორბიტალური ფრენებისა და მომავალი მთვარისა თუ მარსის მისიების მოსამზადებლად. ტესტების მთავარი მიზანია საფეხურების უსაფრთხო დაბრუნება და მრავალჯერადი გამოყენება.',
    category: 'mission',
    funFact: 'Starship სრულად აწყობილ მდგომარეობაში ისტორიაში ყველაზე მაღალი და მძლავრი რაკეტაა!',
    image: '/img/news-starship.webp',
  },
  {
    id: 'static-news-asteroid',
    title: 'მზის სისტემის ასტეროიდების კვლევა',
    summary:
      'ასტრონომები მუდმივად აკვირდებიან ახლად აღმოჩენილ ასტეროიდებსა და უჩვეულო ორბიტის მქონე მცირე ციურ სხეულებს. მსგავსი ობიექტების შესწავლა მზის სისტემის ადრეული ისტორიის გაგებაში გვეხმარება.',
    category: 'discovery',
    funFact: 'მარსსა და იუპიტერს შორის ასტეროიდთა სარტყელში მილიონობით ასტეროიდი მოძრაობს!',
    image: '/img/topic-asteroids-comets.webp',
  },
  {
    id: 'static-news-europa',
    title: 'ევროპაზე სიცოცხლის პირობების ძიება',
    summary:
      'NASA-ს მისია Europa Clipper მიზნად ისახავს იუპიტერის ყინულოვანი მთვარის, ევროპას შესწავლას, რომლის ყინულოვანი ქერქის ქვეშ უზარმაზარი თხევადი ოკეანე მდებარეობს. მეცნიერები მას მზის სისტემაში სიცოცხლის პოტენციური პირობების ერთ-ერთ მთავარ კანდიდატად მიიჩნევენ.',
    category: 'mission',
    funFact: 'მეცნიერთა შეფასებით, ევროპას მიწისქვეშა ოკეანეში შესაძლოა დედამიწის ყველა ოკეანეზე მეტი წყალი იყოს!',
    image: '/img/news-europa.webp',
  },
  {
    id: 'static-news-blackhole',
    title: 'შავი ხვრელის პირველი რეალური გამოსახულება',
    summary:
      'Event Horizon Telescope-ის საერთაშორისო ქსელმა 2019 წელს გადაიღო M87 გალაქტიკის ცენტრში მდებარე სუპერმასიური შავი ხვრელის ჩრდილის პირველი რეალური გამოსახულება. ეს გალაქტიკა დედამიწიდან დაახლოებით 55 მილიონი სინათლის წლის მანძილზეა.',
    category: 'discovery',
    funFact: 'შავი ხვრელის მოვლენათა ჰორიზონტიდან სინათლეც კი ვერ გაურბის!',
    image: '/img/topic-black-holes.webp',
  },
];
