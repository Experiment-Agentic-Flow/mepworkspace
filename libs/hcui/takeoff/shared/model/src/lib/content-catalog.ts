import { BUILDING_DATA_PROVIDER_KEY } from "@hcworkspace/hcui/content-provider/building-data/model";
import { ITEM_LIBRARY_PROVIDER_KEY } from "@hcworkspace/hcui/content-provider/item-library/model";
import { TOPAZ_COMPONENT_PROVIDER_KEY } from "@hcworkspace/shared/estimating/content-provider/topaz-component/model";

export const ContentCatalogs = {
    Custom: "Custom",
    ItemLibrary: ITEM_LIBRARY_PROVIDER_KEY,
    BuildingData: BUILDING_DATA_PROVIDER_KEY,
    TopazComponent: TOPAZ_COMPONENT_PROVIDER_KEY
  }
  
export type ContentCatalog = typeof ContentCatalogs;