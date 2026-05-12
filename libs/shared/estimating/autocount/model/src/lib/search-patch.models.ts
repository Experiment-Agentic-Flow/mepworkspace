import { SearchResult } from './search-result.model';

export interface SearchPatch {
  name?: SearchResult['name'];
  layerId?: SearchResult['layerId'];
  styleId?: SearchResult['styleId'];
  category?: SearchResult['category'];
}

export interface SubSearchPatch {
  name?: SearchResult['name'];
  layerId?: SearchResult['layerId'];
  styleId?: SearchResult['styleId'];
}
