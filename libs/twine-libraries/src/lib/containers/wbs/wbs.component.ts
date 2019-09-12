import { Component, OnInit, OnDestroy } from '@angular/core';
import { LocalizationManager } from '../../common/localization/LocalizationManager';
import { SystemwbsesFacade, WbsEntities, WbsEntity } from '@hcworkspace/twine-persist';
import { Router } from '@angular/router';
import { WbsVM } from 'apps/twineui/src/app/viewModel/wbs';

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
  wbses: WbsVM[];
  allWbses: WbsVM[] = [];
  levelOneObj: WbsVM;
  wbs: WbsVM;

  constructor(private router: Router, private systemWbsesFacade: SystemwbsesFacade) { }

  ngOnInit() {
    this.systemWbsesFacade.getSelectedWbsTypes$.subscribe(selectedWbsTypes => {
      if (selectedWbsTypes) {
        this.hierarchies = selectedWbsTypes.filter(f => f.parentWorkBreakDownTypeId != null);
        this.wbsTypeData = selectedWbsTypes.find(f => f.parentWorkBreakDownTypeId == null);
        this.hierarchyLevelsApplied = this.hierarchies.length;
        this.setBreadcrumbs(this.wbsTypeData.name);

        let wbses: WbsEntities = [];
        selectedWbsTypes
          .filter(t => t.wbses != null && t.wbses.length > 0)
          .forEach(t => {
            wbses.push(...t.wbses);
          });
        this.wbses = this.formWbses(wbses);

        if (this.wbses.length == 0) {
          this.addLevel();
        }
      }
    });
    this.systemWbsesFacade.loadAllSystemWbses();
  }

  ngOnDestroy() {
    if (this.systemWbsSub) this.systemWbsSub.unsubscribe();
  }

  get hasWbsError(): boolean {
    return this.allWbses.any(wbs => wbs.wbsHasError);
  }

  addLevel() {
    //@Dinesh, I have done validation as per the below commented code, remove if not required.
    // if(this.checkNewRowsOrPendingEditAvailable(this.wbses)) return;
    let wbs = new WbsVM();
    wbs.workBreakDownTypeId = this.hierarchies[0].id;
    wbs.wbsType = this.hierarchies[0];
    wbs.levelNo = 1;
    this.wbses.push(wbs);
    this.allWbses.push(wbs);
    setTimeout(()=>{
      wbs.codeInput.input.nativeElement.focus();
    });
  }

  // checkNewRowsOrPendingEditAvailable(childLevels: WbsVM[]): boolean {
  //   for (let i = 0; i < childLevels.length; i++) {
  //     let levelData = childLevels[i];
  //     if (levelData.isNewParentWbs || levelData.pendingEdit) return true;
  //     if (levelData.childrenLevels.length > 0) {
  //       let isDataValid = this.checkNewRowsOrPendingEditAvailable(levelData.childrenLevels);
  //       if (isDataValid) return true;
  //     }
  //   }
  //   return false;
  // }

  get gridContainerHeight(): string {
    return window.document.body.clientHeight - 290 + 'px';
  }

  setBreadcrumbs(libName: string) {
    this.breadcrumbItems.clear();
    // TODO: Use right path if other than libraries
    this.breadcrumbItems.push([LocalizationManager.getElementText('Generic_Wbses'), '/libraries/wbs']);
    this.breadcrumbItems.push([libName, '']);
  }

  formWbses(wbses: WbsEntities): WbsVM[] {
    let result: WbsVM[] = [];

    wbses
      .filter(wbs => wbs.parentWorkBreakDownId == null)
      .forEach(wbs => {
        let wbsVM = new WbsVM();
        wbsVM.levelNo = 1;
        wbsVM.wbsType = this.hierarchies[wbsVM.levelNo - 1];
        wbsVM.loadFromDto(wbs);
        result.push(wbsVM);
        this.allWbses.push(wbsVM);
        this.formWbes(wbses, wbsVM);
      });

    return result;
  }

  formWbes(wbses: WbsEntities, parentWbs: WbsVM) {
    wbses
      .filter(wbs => wbs.parentWorkBreakDownId == parentWbs.id)
      .forEach(wbs => {
        let wbsVM = new WbsVM();
        wbsVM.loadFromDto(wbs);
        wbsVM.parent = parentWbs;
        wbsVM.levelNo = parentWbs.levelNo + 1;
        wbsVM.wbsType = this.hierarchies[wbsVM.levelNo - 1];
        parentWbs.childrenLevels.push(wbsVM);
        this.allWbses.push(wbsVM);
        this.formWbes(wbses, wbsVM);
      });
  }
}
