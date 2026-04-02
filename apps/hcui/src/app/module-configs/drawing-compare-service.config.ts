import { environment } from '../../environments/environment';
import { DrawingCompareServiceConfig } from '@hcworkspace/shared/estimating/drawing-compare/data-access';

export const drawingCompareServiceConfig: DrawingCompareServiceConfig = {
  drawingCompareSettings: environment.drawingCompareSettings,
};
