export type AchievementRequirementType = 'quizzes' | 'xp' | 'level' | 'perfect' | 'vr';

export interface AchievementDefinition {
  id: string;
  name: string;
  description: string;
  icon: 'compass' | 'book' | 'award' | 'zap' | 'rocket' | 'trophy' | 'shield' | 'crown' | 'check' | 'glasses';
  xpReward: number;
  requirementType: AchievementRequirementType;
  requirementValue: number;
}

export const ACHIEVEMENTS_CATALOG: AchievementDefinition[] = [
  {
    id: 'first-step',
    name: 'პირველი ნაბიჯი',
    description: 'დაასრულე შენი პირველი ასტრონომიული ქვიზი',
    icon: 'compass',
    xpReward: 50,
    requirementType: 'quizzes',
    requirementValue: 1,
  },
  {
    id: 'student',
    name: 'მოსწავლე',
    description: 'დაასრულე 5 სასწავლო ქვიზი',
    icon: 'book',
    xpReward: 100,
    requirementType: 'quizzes',
    requirementValue: 5,
  },
  {
    id: 'expert',
    name: 'ექსპერტი',
    description: 'დაასრულე ყველა 10 სასწავლო ქვიზი',
    icon: 'award',
    xpReward: 200,
    requirementType: 'quizzes',
    requirementValue: 10,
  },
  {
    id: 'xp-collector',
    name: 'XP კოლექტორი',
    description: 'დააგროვე სულ მცირე 100 XP',
    icon: 'zap',
    xpReward: 50,
    requirementType: 'xp',
    requirementValue: 100,
  },
  {
    id: 'space-explorer',
    name: 'კოსმოსური მკვლევარი',
    description: 'დააგროვე 500 XP ასტრონომიის შესწავლით',
    icon: 'rocket',
    xpReward: 100,
    requirementType: 'xp',
    requirementValue: 500,
  },
  {
    id: 'galaxy-champion',
    name: 'გალაქტიკის ჩემპიონი',
    description: 'მიაღწიე 1000 XP-ს კოსმოსური ცოდნის გზაზე',
    icon: 'trophy',
    xpReward: 200,
    requirementType: 'xp',
    requirementValue: 1000,
  },
  {
    id: 'level-5',
    name: 'დონე 5',
    description: 'მიაღწიე მე-5 დონეს პლატფორმაზე',
    icon: 'shield',
    xpReward: 150,
    requirementType: 'level',
    requirementValue: 5,
  },
  {
    id: 'level-10',
    name: 'დონე 10',
    description: 'მიაღწიე მე-10 დონეს პლატფორმაზე',
    icon: 'crown',
    xpReward: 300,
    requirementType: 'level',
    requirementValue: 10,
  },
  {
    id: 'perfect',
    name: 'პერფექტი',
    description: 'მიიღე 100% შედეგი (5/5) რომელიმე ქვიზში',
    icon: 'check',
    xpReward: 100,
    requirementType: 'perfect',
    requirementValue: 1,
  },
  {
    id: 'vr-traveler',
    name: 'VR მოგზაური',
    description: 'სცადე VR მისიის გაშვება პროტოტიპის გალერიიდან',
    icon: 'glasses',
    xpReward: 75,
    requirementType: 'vr',
    requirementValue: 1,
  },
];
