import { SelectedProject } from '@hcworkspace/shared-projects-desktop-ui/projects/model';
import { createAction, props, union } from '@ngrx/store';

export const setSelectedProjectEvent = createAction(
  '[Projects] Set Selected Project Event',
  props<{ selectedProjectEvent: SelectedProject }>()
);

export const setCustomersDirectConnectLicenseId = createAction(
    '[Projects] Set Customers Direct Connect License Id',
    props<{ connectLicenseId: string }>()
);

const desktopProjectsActions = union({
    setSelectedProjectEvent
});

export type DesktopProjectsActionsUnion = typeof desktopProjectsActions;