import { environment } from "../../environments/environment";
import { ItemManagerConfig } from "@hcworkspace/hcui/item-manager/data-access";

export const itemManagerConfig: ItemManagerConfig = {
  itemManagerFolderURI: environment.itemManagerFolderURI,
  itemManagerPartURI: environment.itemManagerPartURI,
  favoriteURI: environment.favoriteURI
}
