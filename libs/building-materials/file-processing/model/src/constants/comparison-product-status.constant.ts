import { ComparisonProductStatus } from '../enums';

export const COMPARISON_PRODUCT_STATUS_LABEL: Record<ComparisonProductStatus, string> = {
  [ComparisonProductStatus.New]: 'New item',
  [ComparisonProductStatus.Updated]: 'Updated',
  [ComparisonProductStatus.Unchanged]: 'Unchanged',
  [ComparisonProductStatus.Critical]: 'Critical',
};
