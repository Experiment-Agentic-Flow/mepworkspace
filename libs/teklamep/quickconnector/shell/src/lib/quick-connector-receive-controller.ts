import { QuickConnectorConfig, ReceiveController, UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';

export class QuickConnectorReceiveController extends ReceiveController {
  initFunction: () => void;
  constructor(initFunction: () => void) {
    super();
    this.initFunction = initFunction;
  }
  public initialize(obj: QuickConnectorConfig): void {
    UserConfig.setPortalConfig(obj);
    this.initFunction();
  }
}
