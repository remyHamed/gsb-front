export type Skill = 'service' | 'cuisine' | 'bar' | 'plonge' | 'caisse' | 'accueil';

export interface SkillOption {
  readonly value: Skill;
  readonly label: string;
}

export const AVAILABLE_SKILLS: readonly SkillOption[] = [
  { value: 'service', label: 'Service' },
  { value: 'cuisine', label: 'Cuisine' },
  { value: 'bar', label: 'Bar' },
  { value: 'plonge', label: 'Plonge' },
  { value: 'caisse', label: 'Caisse' },
  { value: 'accueil', label: 'Accueil' },
];