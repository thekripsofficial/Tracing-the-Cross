import { ConfessionDocument } from './types';

import apostlesCreed from './apostlesCreed';
import niceneCreed from './niceneCreed';
import westminsterConfession from './westminsterConfession';
import heidelbergCatechism from './heidelbergCatechism';
import thirtyNineArticles from './thirtyNineArticles';
import augsburgConfession from './augsburgConfession';
import belgicConfession from './belgicConfession';
import canonsDort from './canonsDort';
import lutherSmallCatechism from './lutherSmallCatechism';
import westminsterShorterCatechism from './westminsterShorterCatechism';
import baptistFaithMessage from './baptistFaithMessage';
import secondLondonConfession from './secondLondonConfession';
import chicagoStatementInerrancy from './chicagoStatementInerrancy';
import agFundamentalTruths from './agFundamentalTruths';
import calvaryChapelDistinctives from './calvaryChapelDistinctives';
import westminsterLargerCatechism from './westminsterLargerCatechism';

export const ALL_CONFESSIONS: ConfessionDocument[] = [
  apostlesCreed,
  niceneCreed,
  augsburgConfession,
  lutherSmallCatechism,
  belgicConfession,
  heidelbergCatechism,
  westminsterConfession,
  westminsterShorterCatechism,
  westminsterLargerCatechism,
  canonsDort,
  secondLondonConfession,
  thirtyNineArticles,
  baptistFaithMessage,
  chicagoStatementInerrancy,
  agFundamentalTruths,
  calvaryChapelDistinctives,
];

export function findConfession(id: string): ConfessionDocument | undefined {
  return ALL_CONFESSIONS.find((doc) => doc.id === id);
}

export { ConfessionDocument };
export * from './types';
