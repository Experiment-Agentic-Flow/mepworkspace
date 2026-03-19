import { ConnectFileItem } from '../models/connect-file-data.interface';
import { OriginType } from '@hcworkspace/livecount/quantity-takeoff/model';

export function computeAggregatedSourceFileId(items: ConnectFileItem[]): string | null {
  const sourceFileIds = new Set<string>();

  for (const item of items) {
    // 3D model source
    if (item.origin !== OriginType.manual && item.jobModelId) {
      sourceFileIds.add(item.jobModelId);
    }
    // Drawing annotation sources (manual elements referencing a drawing)
    Object.keys(item)
      .filter((key) => !!item[key]?.annotationId && !!item[key]?.drawingId)
      .forEach((key) => sourceFileIds.add(item[key].drawingId));
  }

  if (sourceFileIds.size === 0) return null;
  if (sourceFileIds.size === 1) return [...sourceFileIds][0];
  return OriginType.varies; // 'Varies'
}
