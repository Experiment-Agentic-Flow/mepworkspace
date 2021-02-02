import { ContentSearchProviderConfig } from "@hcworkspace/shared/content-search/feature";
import { Observable } from "rxjs";

export interface ContentProvider {
    providerKey: string
    contentSearchConfig: ContentSearchProviderConfig
    getItemDetails: <T, U>(itemId: string, mapper: (item: U) => T) => Observable<T>;
}