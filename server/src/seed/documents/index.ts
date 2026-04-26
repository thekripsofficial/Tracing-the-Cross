export interface DocumentEntry {
  title: string;
  shortTitle: string;
  docType: 'confession' | 'catechism' | 'creed' | 'statement' | 'article';
  traditionSlug: string | null; // matches denomination short_name, null = ecumenical
  year: number;
  sourceUrl: string;
  sections: { ref: string; title: string; text: string }[];
}

import { apostlesCreed } from './apostlesCreed';
import { niceneCreed } from './niceneCreed';
import { niceneConstantinopolitan } from './niceneConstantinopolitan';
import { augsburgConfession } from './augsburgConfession';
import { lutherSmallCatechism } from './lutherSmallCatechism';
import { belgicConfession } from './belgicConfession';
import { heidelbergCatechism } from './heidelbergCatechism';
import { canonsDort } from './canonsOfDort';
import { westminsterConfession } from './westminsterConfession';
import { westminsterShorterCatechism } from './westminsterShorterCatechism';
import { westminsterLargerCatechism } from './westminsterLargerCatechism';
import { secondLondonConfession } from './secondLondonConfession';
import { thirtyNineArticles } from './thirtyNineArticles';
import { baptistFaithMessage } from './baptistFaithMessage';
import { chicagoStatementInerrancy } from './chicagoStatement';
import { agFundamentalTruths } from './agFundamentalTruths';
import { calvaryChapelDistinctives } from './calvaryChapelDistinctives';

export const ALL_DOCUMENTS: DocumentEntry[] = [
  apostlesCreed,
  niceneCreed,
  niceneConstantinopolitan,
  augsburgConfession,
  lutherSmallCatechism,
  belgicConfession,
  heidelbergCatechism,
  canonsDort,
  westminsterConfession,
  westminsterShorterCatechism,
  westminsterLargerCatechism,
  secondLondonConfession,
  thirtyNineArticles,
  baptistFaithMessage,
  chicagoStatementInerrancy,
  agFundamentalTruths,
  calvaryChapelDistinctives,
];
