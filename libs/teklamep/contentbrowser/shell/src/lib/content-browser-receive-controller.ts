import { ContentBrowserConfig, ReceiveController } from '@hcworkspace/teklamep/shared/utils/user-config';
import { ContentBrowserFacade } from './+state/content-browser.facade';

export class ContentBrowserReceiveController extends ReceiveController {
  constructor(private contentBrowserFacade: ContentBrowserFacade) {
    super();
  }

  public initialize(obj: ContentBrowserConfig): void {
    if (obj.preselectedProductType) {
      this.contentBrowserFacade.LoadPreselectedProductType(obj.preselectedProductType);
    } else if (obj.preselectedComponentGroup) {
      this.contentBrowserFacade.LoadPreselectedComponentGroup(obj.preselectedComponentGroup);
    }
  }
}
