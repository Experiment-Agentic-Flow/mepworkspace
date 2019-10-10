import { Component, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { LocalizationManager } from '../../common/localization/LocalizationManager';
import { SystemwbsesFacade, WbsEntities, WbsEntity } from '@hcworkspace/twine-persist';
import { Router } from '@angular/router';
import { Key } from 'wijmo/wijmo';
import { SidePanelComponent } from '../../common/side-panel/side-panel.component';
import { WbsTypeDto } from 'apps/twineui/src/app/dto/wbstype';
import { WbsVM, EditingWbsRow } from 'apps/twineui/src/app/viewModel/wbs';
import { nameof } from '../../utils/nameof';
import { WbsSettingsVM } from '../../components/wbses/wbs-settings/wbs-settings.component';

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
  isSidePanel: false;
  wbsSettings = new WbsSettingsVM();
  showSettings = false;

  @ViewChild('settingsPanel', { static: false }) settingsPanel: SidePanelComponent;

  constructor(private router: Router, private systemWbsesFacade: SystemwbsesFacade) { }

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

        let lastModifiedDetails = [];
        lastModifiedDetails = [this.wbsTypeData, ...this.hierarchies].map(h => {
          return {
            lastModified: h.lastModified,
            lastModifiedBy: h.lastModifiedBy
          };
        });

        this.wbses = this.formWbses(wbses);

        if (this.wbses.length == 0) {
          this.addLevel();
        } else {
          lastModifiedDetails.push(
            ...this.allWbses.map(h => {
              return {
                lastModified: h.wbs.lastModified,
                lastModifiedBy: h.wbs.lastModifiedBy
              };
            })
          );
        }
        let item = lastModifiedDetails.max((item1, item2) => {
          if (item1.lastModified > item2.lastModified) {
            return 1;
          } else if (item1.lastModified < item2.lastModified) {
            return -1;
          }
          return 0;
        });
        this.wbsSettings.wbsTypeData = this.wbsTypeData;
        this.wbsSettings.wbsHierarchies = this.hierarchies;
        this.wbsSettings.lastModified = item.lastModified;
        this.wbsSettings.lastModifiedBy = item.lastModifiedBy;
      }
    });

    this.systemWbsesFacade.getUpdated$.subscribe(updatedWbsType => {
      if (this.wbsTypeData && updatedWbsType) {
        if (this.wbsTypeData.id === updatedWbsType.id) {
          this.setBreadcrumbs(updatedWbsType.name);
        }
      }
    });

    this.systemWbsesFacade.loadAllSystemWbses();
  }

  get hasWbsError(): boolean {
    return this.allWbses.any(wbs => wbs.isNewParentWbs || wbs.wbsHasError);
  }

  addLevel() {
    if (!this.hasWbsError) {
      this.wbses.forEach(wbs => {
        if (wbs.isExpanded && wbs.onExpandOrCollapse) {
          wbs.onExpandOrCollapse();
        }
      })

      let wbs = new WbsVM();
      wbs.workBreakDownTypeId = this.hierarchies[0].id;
      wbs.parentWorkBreakDownId = null;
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
  }

  onWbsLevelDeleted(wbs: EditingWbsRow) {
    if (wbs) {
      if (wbs.isDuplicated) {
        let duplicatedLevel = this.wbses.find(l => l.isDuplicated && l.wbs.id !== wbs.wbs.id);
        duplicatedLevel.isDuplicated = false;
        duplicatedLevel.codeLogic.errorCode = '';
        if (duplicatedLevel.nameLogic.errorCode === 'FieldDataError_WbsItemDescriptionAlreadyExists') {
          duplicatedLevel.nameLogic.errorCode = '';
        }

        setTimeout(() => {
          duplicatedLevel.codeInput.input.nativeElement.focus();
        })
      }
      this.wbses.remove(wbs);
      this.allWbses.remove(wbs);
    }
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

  openSettings() {
    if (this.settingsPanel) {
      this.showSettings = true;
      this.settingsPanel.show();
    }
  }

  onCloseSettings() {
    this.showSettings = false;
  }
}
