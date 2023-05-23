import { ElementSelectorConfig, ReceiveController, UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';

export class ElementSelectorReceiveController extends ReceiveController {
  initFunction: () => void;
  constructor(initFunction: () => void) {
    super();
    this.initFunction = initFunction;
  }
  public initialize(obj: ElementSelectorConfig): void {
    UserConfig.setPortalConfig(obj);
    this.initFunction();
  }
}
