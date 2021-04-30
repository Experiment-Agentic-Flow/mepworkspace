import { environment } from "../../environments/environment";
import { ItemLibraryDataAccessConfig } from "@hcworkspace/hcui/content-providers/item-library/data-access";

export const itemLibraryDataAccessConfig: ItemLibraryDataAccessConfig = {
  itemLibraryURI: environment.itemManagerPartURI,
  itemManagerFolderURI: environment.itemManagerFolderURI,
  favoriteURI: environment.favoriteURI
}
