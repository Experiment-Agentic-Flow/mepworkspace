export const selectedViewKeyForEstimate = (estimateId: string, gridId?: string): string =>
  gridId ? `grid-view-selected-for-estimate-${estimateId}-${gridId}` : `grid-view-selected-for-estimate-${estimateId}`;

export const selectedViewKeyForUser = (userId: string, gridId?: string): string =>
  gridId ? `grid-view-selected-for-user-${userId}-${gridId}` : `grid-view-selected-for-user-${userId}`;
