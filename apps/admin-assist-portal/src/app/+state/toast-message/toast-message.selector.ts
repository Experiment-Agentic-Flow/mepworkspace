import { createFeatureSelector, createSelector } from "@ngrx/store";
import { TOAST_MESSAGE_FEATURE_KEY, ToastMessageState } from "./toast-message.reducer";

const getToastMessageState = createFeatureSelector<ToastMessageState>(TOAST_MESSAGE_FEATURE_KEY);
const getToastMessage = createSelector(getToastMessageState, (state: ToastMessageState) => state.toastMessageConfig);

export const toastMessageQuery = {
  getToastMessage
};