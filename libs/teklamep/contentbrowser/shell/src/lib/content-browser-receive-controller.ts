import { ContentBrowserConfig, ReceiveController, UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';
import { ContentBrowserFacade } from './+state/content-browser.facade';
import { Router } from '@angular/router';
import { ErrorHandlerService } from '@hcworkspace/teklamep/shared/error';

export class ContentBrowserReceiveController extends ReceiveController {

  initFunction: () => void;

  constructor(private contentBrowserFacade: ContentBrowserFacade, private router: Router, private errorHandlerService: ErrorHandlerService, initFunction: () => void) {
    super();
    this.initFunction = initFunction;
  }

  public initialize(obj: ContentBrowserConfig): void {
    
    this.errorHandlerService.resetErrorsAndWarnings();
    this.contentBrowserFacade.resetErrorsAndWarnings();
    UserConfig.setPortalConfig(obj);
    this.initFunction();
    if (obj.isEditMode && obj.trimbleIdForEdit) {
      this.contentBrowserFacade.InitializeEditMode(obj.trimbleIdForEdit);
    } else if (obj.preselectedProductType) {
      this.contentBrowserFacade.LoadPreselectedProductType(obj.preselectedProductType);
    } else if (obj.preselectedComponentGroup) {
      this.contentBrowserFacade.LoadPreselectedComponentGroup(obj.preselectedComponentGroup);
    } else {
      this.resetPortalConfigProperties();
      this.router.navigate(['/selector']).then(() => {
        this.contentBrowserFacade.updateSelectedFilters([]);
        this.contentBrowserFacade.changeSelectedEntity({});
        this.contentBrowserFacade.resetEditEntity();
      });
    }
    this.resetPortalConfigProperties();
  }

  private resetPortalConfigProperties(): void {
    //We must reset these properties to be able to go back to the selector page
    UserConfig.getPortalConfig<ContentBrowserConfig>().trimbleIdForEdit = '';
    UserConfig.getPortalConfig<ContentBrowserConfig>().preselectedProductType = '';
    UserConfig.getPortalConfig<ContentBrowserConfig>().preselectedComponentGroup = '';

  }
}
