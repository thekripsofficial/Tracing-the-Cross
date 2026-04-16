/**
 * A single traceable fact extracted from a source.
 * Every important claim in a ChurchProfile should be backed by one or more of these.
 */
export interface ChurchFact {
  field: string;        // e.g. "worship.serviceTime", "leadership.seniorPastor.name"
  value: string;
  sourceUrl: string;
  sourceType: 'website' | 'wikipedia' | 'facebook' | 'yelp' | 'manual' | 'other';
  confidence: 'high' | 'medium' | 'low';
  extractedAt: string;  // ISO 8601
  verified: boolean;
}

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

  heroImageUrl?: string; // exterior / campus photo
  leadership: {
    seniorPastor: {
      name: string;
      title: string;
      photoUrl?: string; // headshot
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

  // Provenance — optional for now, required once backend is live
  sources?: ChurchFact[];
  dataConfidence?: 'high' | 'medium' | 'low' | 'unverified';
  verifiedAt?: string; // ISO 8601
  lastCrawledAt?: string; // ISO 8601
}
