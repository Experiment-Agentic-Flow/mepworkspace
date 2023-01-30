import { environment } from '../../environments/environment';
import { MyContentDataAccessConfig } from '@hcworkspace/hcui/content-provider/item-library/data-access';

export const myContentDataAccessConfig: MyContentDataAccessConfig = {
  itemLibraryURI: environment.itemManagerPartURI,
  itemManagerFolderURI: environment.itemManagerFolderURI,
  favoriteURI: environment.favoriteURI,
};
