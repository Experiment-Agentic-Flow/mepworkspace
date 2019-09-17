import { Component, OnInit, OnDestroy } from '@angular/core';
import { LocalizationManager } from '../../common/localization/LocalizationManager';
import { SystemwbsesFacade, WbsEntities, WbsEntity } from '@hcworkspace/twine-persist';
import { Router } from '@angular/router';
import { Key } from 'wijmo/wijmo';
import { SidePanelComponent } from '../../common/side-panel/side-panel.component';
import { WbsTypeDto } from 'apps/twineui/src/app/dto/wbstype';
import { WbsVM, EditingWbsRow } from 'apps/twineui/src/app/viewModel/wbs';
import { nameof } from '../../utils/nameof';
import { WbsVM, EditingWbsRow } from 'apps/twineui/src/app/viewModel/wbs';
import { nameof } from '../../utils/nameof';

@Component({
  selector: 'hcworkspace-wbs',
  templateUrl: './wbs.component.html',
  styleUrls: ['./wbs.component.scss']
})
export class WbsComponent implements OnInit {
  // Tuple of [text, value]
  readonly breadcrumbItems: [string, string][] = [];
  hierarchies: any;
  wbsTypeData: any;
  wbses: EditingWbsRow[];
  allWbses: EditingWbsRow[] = [];
  wbs: EditingWbsRow;
  isSidePanel: false;

  constructor(private router: Router, private systemWbsesFacade: SystemwbsesFacade) {}

  ngOnInit() {
    this.systemWbsesFacade.getSelectedWbsTypes$.subscribe(selectedWbsTypes => {
      if (selectedWbsTypes) {
        this.hierarchies = selectedWbsTypes.filter(f => f.parentWorkBreakDownTypeId != null);
        this.wbsTypeData = selectedWbsTypes.find(f => f.parentWorkBreakDownTypeId == null);
        this.setBreadcrumbs(this.wbsTypeData.name);

        let wbses: WbsEntities = [];
        this.hierarchies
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

  get hasWbsError(): boolean {
    return this.allWbses.any(wbs => wbs.wbsHasError);
  }

  addLevel() {
    let wbs = new WbsVM();
    wbs.workBreakDownTypeId = this.hierarchies[0].id;
    wbs.wbsType = this.hierarchies[0];

    let wbsRow = EditingWbsRow.fromWbsVM(wbs);
    wbsRow.levelNo = 1;
    this.wbses.push(wbsRow);
    this.allWbses.push(wbsRow);

    setTimeout(() => {
      if (wbsRow.codeInput) {
        wbsRow.codeInput.input.nativeElement.focus();
      }
    });
  }

  onWbsLevelDeleted(wbs: EditingWbsRow) {
    this.wbses.remove(wbs);
    this.allWbses.remove(wbs);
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

  formWbses(wbses: WbsEntities): EditingWbsRow[] {
    let result: EditingWbsRow[] = [];

    wbses
      .filter(wbs => wbs.parentWorkBreakDownId == null)
      .forEach(wbs => {
        let wbsVM = new WbsVM();
        wbsVM.loadFromDto(wbs);
        wbsVM.wbsType = this.hierarchies[0];

        let wbsRow = EditingWbsRow.fromWbsVM(wbsVM);
        wbsRow.levelNo = 1;
        result.push(wbsRow);
        this.allWbses.push(wbsRow);

        this.formWbes(wbses, wbsRow);
      });

    return result;
  }

  formWbes(wbses: WbsEntities, parentWbs: EditingWbsRow) {
    wbses
      .filter(wbs => wbs.parentWorkBreakDownId == parentWbs.wbs.id)
      .forEach(wbs => {
        let wbsVM = new WbsVM();
        wbsVM.loadFromDto(wbs);
        wbsVM.parent = parentWbs.wbs;
        wbsVM.wbsType = this.hierarchies[parentWbs.levelNo];

        let wbsRow = EditingWbsRow.fromWbsVM(wbsVM);
        wbsRow.levelNo = parentWbs.levelNo + 1;
        wbsRow.editingWbsRowParent = parentWbs;
        parentWbs.children.push(wbsRow);
        this.allWbses.push(wbsRow);

        this.formWbes(wbses, wbsRow);
      });
  }

  onWbsUpdated(value: {wbs: WbsTypeDto, fieldName: string, extra?: any}){
    console.log(value.wbs)
    console.log(value.fieldName)
    switch (value.fieldName) {
      case nameof<WbsTypeDto>("name"):
        this.setBreadcrumbs(this.wbsTypeData.name);
        break;
      case nameof<WbsTypeDto>("isOnline"):
        this.wbsTypeData.isOnline = value.wbs.isOnline;
        break;
    }

    if (value.wbs){
      this.wbsTypeData.lastModified = value.wbs.lastModified;
      this.wbsTypeData.lastModifiedBy = value.wbs.lastModifiedBy;
    }
  }
}
