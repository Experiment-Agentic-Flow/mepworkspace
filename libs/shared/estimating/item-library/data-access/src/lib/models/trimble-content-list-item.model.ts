import { ContentListItem } from '@hcworkspace/shared/content/list-management/model';

export interface TrimbleContentListItem extends ContentListItem { 
    itemProps: Partial<TrimbleContentProps>;
}

export interface TrimbleContentProps {
    netPrice: number;
    customLabor: number;
    discountMultiplier: number;
}

export type TrimbleContentListItemCreation = Pick<TrimbleContentListItem, 'sourceIdentifier' | 'description' | 'itemProps'>;