import { Component, OnInit, OnDestroy } from '@angular/core';
import { LocalizationManager } from '../../common/localization/LocalizationManager';
import { WbsTypeDto } from 'apps/twineui/src/app/dto/wbstype';
import { SystemwbsesFacade } from '@hcworkspace/twine-persist';
import { map, filter } from 'rxjs/operators';

@Component({
  selector: 'hcworkspace-wbs',
  templateUrl: './wbs.component.html',
  styleUrls: ['./wbs.component.scss']
})
export class WbsComponent implements OnInit, OnDestroy {
  // Tuple of [text, value]
  readonly breadcrumbItems: [string, string][] = [];
  wbsType: WbsTypeDto;
  systemWbsSub: any;
  isNewLevel: Boolean;

  constructor(private systemWbsesFacade: SystemwbsesFacade) {
    this.wbsType = new WbsTypeDto();
  }

  ngOnInit() {
    this.systemWbsSub = this.systemWbsesFacade.createdWbsType$.subscribe(createdWbsType => {
      this.wbsType.name = createdWbsType.name;
      this.setBreadcrumbs(this.wbsType.name);
      this.wbsType.hierarchyLevels = createdWbsType.hierarchyLevels;
    });
  }

  ngOnDestroy() {
    if (this.systemWbsSub) this.systemWbsSub.unsubscribe();
  }

  addLevel() {
    this.isNewLevel = true;
  }

  setBreadcrumbs(libName: string) {
    this.breadcrumbItems.clear();
    // TODO: Use right path if other than libraries
    this.breadcrumbItems.push([LocalizationManager.getElementText('Generic_Wbses'), '/libraries']);
    this.breadcrumbItems.push([libName, '']);
  }
}
