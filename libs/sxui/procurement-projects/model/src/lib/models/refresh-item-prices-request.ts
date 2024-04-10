import {RefreshItemPriceView} from './refresh-item-price-view-model';

export interface RefreshItemPricesRequest{
    applicationId: string;
    aggregateId: string;
    items: RefreshItemPriceView[];
}