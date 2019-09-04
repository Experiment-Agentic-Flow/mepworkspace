import { Component, OnInit, OnDestroy } from '@angular/core';
import { LocalizationManager } from '../../common/localization/LocalizationManager';
import { SystemwbsesFacade } from '@hcworkspace/twine-persist';
import { Router } from '@angular/router';
import { Key } from 'wijmo/wijmo';

@Component({
  selector: 'hcworkspace-wbs',
  templateUrl: './wbs.component.html',
  styleUrls: ['./wbs.component.scss']
})
export class WbsComponent implements OnInit, OnDestroy {
  // Tuple of [text, value]
  readonly breadcrumbItems: [string, string][] = [];
  systemWbsSub: any;
  isNewLevel: Boolean;
  wbsTableName: string;
  hierarchyLevelsApplied: number;
  hierarchies: any;
  wbsTypeData: any;

  constructor(private router: Router, private systemWbsesFacade: SystemwbsesFacade) {}

  ngOnInit() {
    this.systemWbsesFacade.createdId$.subscribe(createdId => {
      if (createdId) {
        this.systemWbsesFacade.createdWbsType$.subscribe(createdWbsType => {
          if (createdWbsType) {
            this.hierarchies = createdWbsType.filter(f => f.parentWorkBreakDownTypeId != null);
            this.wbsTypeData = createdWbsType[0];
            this.hierarchyLevelsApplied = this.hierarchies.length;
            this.setBreadcrumbs(this.wbsTypeData.name);
          }
        });
      }
    });

    this.systemWbsesFacade.selectedId$.subscribe(selectedId => {
      if (selectedId) {
        this.systemWbsesFacade.selectedWbsType$.subscribe(selectedWbsType => {
          if (selectedWbsType) {
            //TODO

            this.systemWbsesFacade.allSystemWbses$.subscribe(allWbsType => {
              let allHasRoot = allWbsType.filter(a => a.rootWorkBreakDownTypeId === selectedId);
            });

            this.hierarchies = selectedWbsType.filter(f => f.parentWorkBreakDownTypeId != null);
            this.wbsTypeData = selectedWbsType.find(f => f.parentWorkBreakDownTypeId == null);
            this.hierarchyLevelsApplied = this.hierarchies.length;
            this.setBreadcrumbs(this.wbsTypeData.name);
          }
        });
      }
    });
    this.systemWbsesFacade.loadAllSystemWbses();
  }

  ngOnDestroy() {
    if (this.systemWbsSub) this.systemWbsSub.unsubscribe();
  }

  addLevel() {
    this.isNewLevel = true;
  }

  get gridContainerHeight(): string {
    return window.document.body.clientHeight - 290 + 'px';
  }

  setBreadcrumbs(libName: string) {
    this.breadcrumbItems.clear();
    // TODO: Use right path if other than libraries
    this.breadcrumbItems.push([LocalizationManager.getElementText('Generic_Wbses'), '/libraries/wbs']);
    this.breadcrumbItems.push([libName, '']);
  }
}
