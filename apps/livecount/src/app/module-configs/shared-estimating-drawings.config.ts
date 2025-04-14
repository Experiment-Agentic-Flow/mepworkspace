import { SharedEstimatingDrawingsConfig } from '@hcworkspace/shared/estimating/drawings/data-access';
import { of } from 'rxjs';

export const sharedEstimatingDrawingsConfig: SharedEstimatingDrawingsConfig = {
  isNoDrawingRequired$: of(false)
};