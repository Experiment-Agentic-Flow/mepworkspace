import { WbsMetadata } from './wbs-metadata';
import { WbsUpdateAction } from './wbs-update-action.model';

export interface WbsFieldUpdate {
  action: WbsUpdateAction;
  value?: string;
  metadata?: WbsMetadata;
}
