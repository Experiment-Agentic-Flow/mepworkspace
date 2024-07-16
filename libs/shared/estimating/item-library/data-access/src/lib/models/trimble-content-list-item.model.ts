import { ContentListItem } from '@hcworkspace/shared/content/list-management/model';

export interface TrimbleContentListItem extends ContentListItem { 
    itemProps: TrimbleContentProps;
}

export interface TrimbleContentProps {
    netPrice: number;
    customLabor: number;
    discountMultiplier: number;
}

export interface TrimbleContentListItemCreation extends Pick<TrimbleContentListItem, 'sourceIdentifier' | 'description'> {
    itemProps: Partial<TrimbleContentProps>;
}