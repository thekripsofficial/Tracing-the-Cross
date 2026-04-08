export interface Church {
  id: string;
  name: string;
  address: string;
  neighborhood: string;
  phone?: string;
  email?: string;
  website?: string;
  lat: number;
  lng: number;
  denomination: string;
  denominationShort: string;
  affiliation: string[];
  lgbtqAffirming?: boolean;
  politicalLeaning: 'conservative' | 'moderate' | 'progressive';
  tagline?: string;
  mission?: string;
  description?: string;
  worship: {
    style: string;
    serviceTime: string;
    extraServices?: string[];
    communion?: string;
    livestream?: boolean;
  };
  leadership: {
    seniorPastor: {
      name: string;
      title: string;
      background?: string;
    };
  };
  history: {
    founded: string;
    milestones: string[];
  };
  size: 'small' | 'medium' | 'large' | 'mega';
  ministries: string[];
  social: {
    facebook?: string;
    instagram?: string;
  };
  spanishService?: boolean;
  multiethnic?: boolean;
  collegeMinistry?: boolean;
  kidsMinistry?: boolean;
}
