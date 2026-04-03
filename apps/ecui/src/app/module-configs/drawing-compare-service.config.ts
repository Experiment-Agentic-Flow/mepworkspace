import { DrawingCompareServiceConfig } from '@hcworkspace/shared/estimating/drawing-compare/data-access';
import { environment } from '../../environments/environment';

export const drawingCompareServiceConfig: DrawingCompareServiceConfig = {
  drawingCompareSettings: environment.drawingCompareSettings,
};
