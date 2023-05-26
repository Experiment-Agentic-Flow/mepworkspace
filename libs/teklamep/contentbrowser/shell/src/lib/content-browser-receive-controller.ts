import { ContentBrowserConfig, ReceiveController, UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';
import { ContentBrowserFacade } from './+state/content-browser.facade';
import { Router } from '@angular/router';

export class ContentBrowserReceiveController extends ReceiveController {

  initFunction:()=>void;
  constructor(private contentBrowserFacade: ContentBrowserFacade, initFunction: () => void, private router: Router) {
  
    super();
    this.initFunction = initFunction;
  }

  public initialize(obj: ContentBrowserConfig): void {

    UserConfig.setPortalConfig(obj);
    //this.initFunction();
    if (obj.isEditMode && obj.trimbleIdForEdit) {
      this.contentBrowserFacade.InitializeEditMode(obj.trimbleIdForEdit);
    } else if (obj.preselectedProductType) {
      this.contentBrowserFacade.LoadPreselectedProductType(obj.preselectedProductType);
    } else if (obj.preselectedComponentGroup) {
      this.contentBrowserFacade.LoadPreselectedComponentGroup(obj.preselectedComponentGroup);
    }else{
      this.router.navigate(['/selector']).then(() => {
       
    UserConfig.getPortalConfig<ContentBrowserConfig>().preselectedProductType = '';
    this.contentBrowserFacade.LoadPreselectedProductType(obj.preselectedProductType);
    this.contentBrowserFacade.LoadPreselectedComponentGroup(obj.preselectedComponentGroup);
      });
    }
    //We must reset these properties to be able to go back to the selector page
    UserConfig.getPortalConfig<ContentBrowserConfig>().trimbleIdForEdit = '';
    UserConfig.getPortalConfig<ContentBrowserConfig>().preselectedProductType = '';
    UserConfig.getPortalConfig<ContentBrowserConfig>().preselectedComponentGroup = '';
   
  }
}
