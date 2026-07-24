import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ToastMessageState } from './toast-message.reducer';
import { AdminAssistPortalConstants } from '../../../settings/admin-assist-portal-constants';

const getToastMessageState = createFeatureSelector<ToastMessageState>(
  AdminAssistPortalConstants.TOAST_MESSAGE_FEATURE_KEY
);
const getToastMessage = createSelector(getToastMessageState, (state: ToastMessageState) => state.toastMessageConfig);

export const toastMessageQuery = {
  getToastMessage,
};
