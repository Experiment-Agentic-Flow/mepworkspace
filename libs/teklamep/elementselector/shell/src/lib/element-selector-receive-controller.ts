import { ElementSelectorConfig, ReceiveController } from '@hcworkspace/teklamep/shared/utils/user-config';

export class ElementSelectorReceiveController extends ReceiveController {
  public initialize(obj: ElementSelectorConfig): void {
    console.log(obj);
  }
}
