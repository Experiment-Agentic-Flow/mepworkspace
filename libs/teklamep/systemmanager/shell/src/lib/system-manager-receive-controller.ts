import { ReceiveController, SystemManagerConfig, UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';

export class SystemManagerReceiveController extends ReceiveController {
  initFunction: () => void;
  constructor(initFunction: () => void) {
    super();
    this.initFunction = initFunction;
  }
  public initialize(obj: SystemManagerConfig): void {
    UserConfig.setPortalConfig(obj);
    this.initFunction();
  }
}
