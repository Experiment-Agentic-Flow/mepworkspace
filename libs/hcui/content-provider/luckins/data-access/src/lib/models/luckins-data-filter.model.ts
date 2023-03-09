import { TSIUniqueIdentifierPair } from './luckins-identifier-pair.model';

export interface LuckinsDataFilter {
  searchWords: string;
  pageSize?: number;
  tsiUniqueIdentifierPairs?: TSIUniqueIdentifierPair[];
}
