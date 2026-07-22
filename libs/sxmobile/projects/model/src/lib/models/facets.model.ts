import { FacetsItem } from './facets-item.model';

export interface Facets {
  commodity: FacetsItem[];
  material: FacetsItem[];
  size: FacetsItem[];
  manufacturer: FacetsItem[];
  itemType: FacetsItem[];
}
