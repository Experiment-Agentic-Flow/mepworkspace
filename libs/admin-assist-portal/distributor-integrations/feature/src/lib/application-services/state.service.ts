import { ToastMessageConfig } from "@hcworkspace/admin-assist-portal/app";

export abstract class StateService {
  abstract showSpinner();
  abstract hideSpinner();
  abstract showToastMessage(toastMessageConfig: ToastMessageConfig);
}