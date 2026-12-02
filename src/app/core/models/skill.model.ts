export type Skill =
  | 'service'
  | 'commande'
  | 'bar'
  | 'caisse'
  | 'accueil'
  | 'open_etage'
  | 'etage_master'
  | 'dispatch'
  | 'bbq_bulgogi'
  | 'bbq_boeuf_mijote';

export interface SkillOption {
  readonly value: Skill;
  readonly label: string;
}

export const AVAILABLE_SKILLS: readonly SkillOption[] = [
  { value: 'service', label: 'Service' },
  { value: 'commande', label: 'Prise de commande' },
  { value: 'bar', label: 'Bar' },
  { value: 'caisse', label: 'Caisse' },
  { value: 'accueil', label: 'Accueil' },
  { value: 'open_etage', label: 'Open étage' },
  { value: 'etage_master', label: 'Étage master' },
  { value: 'dispatch', label: 'Dispatch' },
  { value: 'bbq_bulgogi', label: 'BBQ Bulgogi' },
  { value: 'bbq_boeuf_mijote', label: 'BBQ Bœuf mijoté' },
];