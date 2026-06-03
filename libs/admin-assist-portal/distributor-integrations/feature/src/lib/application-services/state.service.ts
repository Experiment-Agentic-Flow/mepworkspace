import { ToastMessageConfig } from "@hcworkspace/admin-assist-portal/app";
import { Observable } from "rxjs";

export abstract class StateService {
  abstract showSpinner$: Observable<boolean>;

  abstract showSpinner();
  abstract hideSpinner();
  abstract showToastMessage(toastMessageConfig: ToastMessageConfig);
}