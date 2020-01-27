import { Component, OnInit, ViewChild, OnDestroy } from '@angular/core';
import { SystemwbsesFacade, WbsEntities, WbsItemsFacade } from '@hcworkspace/twine-persist';
import { SidePanelComponent } from '../../common/side-panel/side-panel.component';
import { WbsVM, EditingWbsRow } from 'apps/twineui/src/app/viewModel/wbs';
import { WbsSettingsVM, WbsSettingsComponent } from '../../components/wbses/wbs-settings/wbs-settings.component';
import { Subject } from 'rxjs';
import { takeUntil, filter } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'hcworkspace-wbs',
  templateUrl: './wbs.component.html',
  styleUrls: ['./wbs.component.scss']
})
export class WbsComponent implements OnInit, OnDestroy {
  // Tuple of [text, value]
  readonly breadcrumbItems: [string, string][] = [];
  wbsHierarchies: any;
  wbsTypeData: any;
  wbses: EditingWbsRow[];
  allWbses: EditingWbsRow[] = [];
  isSidePanel: false;
  wbsSettings = new WbsSettingsVM();
  showSettings = false;
  private unsubscribe = new Subject<void>();

  @ViewChild('settingsPanel', { static: false }) settingsPanel: SidePanelComponent;
  @ViewChild('wbsSettingsPanel', { static: false }) wbsSettingsPanel: WbsSettingsComponent;

  constructor(private systemWbsesFacade: SystemwbsesFacade,
    private translation: TranslocoService) { }

  ngOnInit() {
    EditingWbsRow.errorId = '';

    this.systemWbsesFacade
      .getSelectedWbsTypes$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(selectedWbsTypes => {
        if (selectedWbsTypes) {
          this.wbsHierarchies = selectedWbsTypes.filter(f => f.parentWorkBreakDownTypeId != null);
          this.wbsTypeData = selectedWbsTypes.find(f => f.parentWorkBreakDownTypeId == null);
          this.setBreadcrumbs(this.wbsTypeData.name);

          let wbses: WbsEntities = [];
          this.wbsHierarchies
            .filter(t => t.wbses != null && t.wbses.length > 0)
            .forEach(t => {
              wbses.push(...t.wbses);
            });

          let lastModifiedDetails = [];
          lastModifiedDetails = [this.wbsTypeData, ...this.wbsHierarchies].map(h => {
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
          this.wbsSettings.wbsHierarchies = this.wbsHierarchies;
          this.wbsSettings.lastModified = item.lastModified;
          this.wbsSettings.lastModifiedBy = item.lastModifiedBy;
        }
      });

    this.systemWbsesFacade.getUpdated$.pipe(takeUntil(this.unsubscribe)).subscribe(updatedWbsType => {
      if (this.wbsTypeData && updatedWbsType) {
        if (this.wbsTypeData.id === updatedWbsType.id) {
          this.setBreadcrumbs(updatedWbsType.name);
        }
      }
    });

    this.translation.langChanges$
    .pipe(takeUntil(this.unsubscribe))
    .subscribe(() => {
      if(this.wbsTypeData){
        this.setBreadcrumbs(this.wbsTypeData.name);
      }
    });

    this.translation.events$.pipe(filter(e => e.type === 'translationLoadSuccess'))
    .pipe(takeUntil(this.unsubscribe))
    .subscribe(() => {
      if(this.wbsTypeData){
        this.setBreadcrumbs(this.wbsTypeData.name);
      }
    });
  }

  ngOnDestroy() {
    this.unsubscribe.next();
    this.unsubscribe.complete();
  }

  get hasWbsError(): boolean {
    return EditingWbsRow.errorId !== '';
  }

  addLevel() {
    if (!this.hasWbsError) {
      this.wbses.forEach(wbs => {
        wbs.isExpanded = false;
      })

      let wbs = new WbsVM();
      wbs.workBreakDownTypeId = this.wbsHierarchies[0].id;
      wbs.parentWorkBreakDownId = null;
      wbs.wbsType = this.wbsHierarchies[0];

      let wbsRow = EditingWbsRow.fromWbsVM(wbs);
      wbsRow.levelNo = 1;
      wbsRow.isRowSelected = true;
      this.wbses.push(wbsRow);
      this.allWbses.push(wbsRow);
      EditingWbsRow.errorId = 'new';

      setTimeout(() => {
        if (wbsRow.codeInput && wbsRow.codeInput.input && wbsRow.codeInput.input.nativeElement) {
          wbsRow.codeInput.input.nativeElement.focus();
        }
      }, 0);
    }
  }

  setBreadcrumbs(libName: string) {
    this.breadcrumbItems.clear();
    // TODO: Use right path if other than libraries
    this.breadcrumbItems.push([this.translation.translate('wbs.breadcrumbTitle'), '/libraries/wbsType']);
    this.breadcrumbItems.push([libName, '']);
  }

  formWbses(wbses: WbsEntities): EditingWbsRow[] {
    let result: EditingWbsRow[] = [];

    wbses
      .filter(wbs => wbs.parentWorkBreakDownId == null)
      .forEach(wbs => {
        let wbsVM = new WbsVM();
        wbsVM.loadFromDto(wbs);
        wbsVM.wbsType = this.wbsHierarchies[0];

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
        wbsVM.wbsType = this.wbsHierarchies[parentWbs.levelNo];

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
      this.wbsSettingsPanel.loadWbsSettingsData(this.wbsSettings, true);
      this.settingsPanel.show();
    }
  }

  onCloseSettings() {
    this.showSettings = false;
    let wbs = this.allWbses.find(wbs => wbs.wbsHasError);

    if (wbs) {
      wbs.setFocusOnErrorElement();
    }
  }

  onScroll() {
    // TwineCommon.hideDropdownOnScroll();
    // event.stopPropagation();
  }


}
