import { createAction, props, union } from '@ngrx/store';

export const setCustomersDirectConnectLicenseId = createAction(
  '[Projects] Set Customers Direct Connect License Id',
  props<{ connectLicenseId: string }>()
);

const desktopProjectsActions = union({
  setCustomersDirectConnectLicenseId
});

export type DesktopProjectsActionsUnion = typeof desktopProjectsActions;
