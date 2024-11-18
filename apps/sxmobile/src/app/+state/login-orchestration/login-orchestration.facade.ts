import { Store } from '@ngrx/store';
import * as fromProjects from '@hcworkspace/sxmobile/projects/data-access';
import { Actions } from '@ngrx/effects';
import * as CustomLicenseActions from '../orchestration.actions';

export class LoginOrchestrationFacade {
  constructor(
    protected store: Store<fromProjects.ProjectsPartialState>,
    protected actions$: Actions
  ) {}

  loadTSOLicense() {
    this.store.dispatch(CustomLicenseActions.loadTSOLicense());
  }

  loadTSOLicenseSuccess() {
    this.store.dispatch(CustomLicenseActions.loadTSOLicenseSuccess());
  }

  loadTSOLicenseFailure() {
    this.store.dispatch(CustomLicenseActions.loadTSOLicenceFailure());
  }

  syncAccountInTSO() {
    this.store.dispatch(CustomLicenseActions.syncAccountInTSO());
  }

  syncAccountInTSOSuccess() {
    this.store.dispatch(CustomLicenseActions.syncAccountInTSOSuccess());
  }

  syncAccountInTSOFailure() {
    this.store.dispatch(CustomLicenseActions.syncAccountInTSOFailure());
  }
}
