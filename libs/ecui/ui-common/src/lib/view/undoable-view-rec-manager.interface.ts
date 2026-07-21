import { ViewRecManager } from './view-rec-manager';
import {
  UndoableChangeField,
  UndoableChangeAddRecord,
  UndoableChangeDeleteRecord,
} from '@hcworkspace/ecui/utils-common-model';

export interface UndoableViewRecManager extends ViewRecManager {
  uiContext: { components: { component: object; data: any }[] };
  uiContextActiveComponent: { component: object; data: any };
  applyUiContext(uiContext: { components: { component: any; data: any }[] });
  doUndoRedoFieldChange: (uc: UndoableChangeField, isRedo: boolean, uiContext: object) => boolean;
  doUndoRedoAddChange: (uc: UndoableChangeAddRecord, isRedo: boolean, uiContext: object) => boolean;
  doUndoRedoDeleteChange: (uc: UndoableChangeDeleteRecord, isRedo: boolean, uiContext: object) => boolean;
}
