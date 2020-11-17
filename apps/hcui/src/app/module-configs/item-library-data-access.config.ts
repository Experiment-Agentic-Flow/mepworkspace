import { environment } from "../../environments/environment";
import { ItemLibraryDataAccessConfig } from "@hcworkspace/shared/content-providers/item-library/data-access";

export const itemLibraryDataAccessConfig: ItemLibraryDataAccessConfig = {
  itemLibraryURI: environment.itemManagerPartURI
}
