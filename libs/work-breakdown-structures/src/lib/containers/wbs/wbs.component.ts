import { Component, OnInit, ViewChild, OnDestroy } from '@angular/core';
import {
  SystemwbsesFacade,
  WbsEntities,
  EstimateService,
  MEPEstimateDto,
  WbsTypeClients
} from '@hcworkspace/twine-persist';
import { Wbs as WbsVM } from 'libs/work-breakdown-structures/src/lib/models/viewmodel/wbs';
import { Subject } from 'rxjs';
import { takeUntil, filter } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';
import { ActivatedRoute } from '@angular/router';
import { EditingWbsRow, WbsSettingsVM } from '../../models/wbs-model';
import { SidePanelComponent, SnackbarService } from '@hcworkspace/twine-libraries';
import { WbsSettingsComponent } from '../../components/wbs-settings/wbs-settings.component';
import {
  SortInfo,
  SortCompareMode
} from '../../../../../twine-estimate/src/lib/components/estimate/spreadsheet/field/SortInfo';
import { DataType } from '../../../../../twine-estimate/src/lib/components/estimate/spreadsheet/field/DataType';
import { FieldPath } from '../../../../../twine-estimate/src/lib/components/estimate/spreadsheet/field/FieldPath';
import { FieldUtils } from '../../../../../twine-estimate/src/lib/components/estimate/spreadsheet/field/FieldUtils';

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
  wbsLoaded = false;
  private sortInfos: SortInfo[];
  private unsubscribe = new Subject<void>();
  estimateInfo = new MEPEstimateDto();

  @ViewChild('settingsPanel', { static: false }) settingsPanel: SidePanelComponent;
  @ViewChild('wbsSettingsPanel', { static: false }) wbsSettingsPanel: WbsSettingsComponent;

  constructor(
    private systemWbsesFacade: SystemwbsesFacade,
    private translation: TranslocoService,
    private readonly _snackbarService: SnackbarService,
    private readonly estimatesService: EstimateService,
    private route: ActivatedRoute
  ) {
    let sortInfoCode: SortInfo = {
      fieldName: FieldPath.nameof<WbsVM>('code'),
      fieldDisplayName: 'Code',
      dataType: DataType.String,
      descending: false,
      compareMode: SortCompareMode.Normal
    };
    let sortInfoName: SortInfo = {
      fieldName: FieldPath.nameof<WbsVM>('name'),
      fieldDisplayName: 'Name',
      dataType: DataType.String,
      descending: false,
      compareMode: SortCompareMode.Normal
    };
    this.sortInfos = [sortInfoCode, sortInfoName];
  }

  ngOnInit() {
    EditingWbsRow.errorId = '';

    this.route.params.pipe(takeUntil(this.unsubscribe)).subscribe(params => {
      let wbsId = params['wbsId'];

      if (wbsId) {
        this.systemWbsesFacade.selectWbsTypes(wbsId);
      }
    });

    this.systemWbsesFacade.getSelectedWbsTypes$.pipe(takeUntil(this.unsubscribe)).subscribe(selectedWbsTypes => {
      if (selectedWbsTypes && selectedWbsTypes.length > 0) {
        this.wbsLoaded = true;
        this.wbsHierarchies = selectedWbsTypes.filter(f => f.parentWorkBreakDownTypeId != null);
        this.wbsTypeData = selectedWbsTypes.find(f => f.parentWorkBreakDownTypeId == null);
        this.setBreadcrumbs(this.wbsTypeData.name);

        const wbses: WbsEntities = [];
        this.wbsHierarchies
          .filter(t => t.wbses != null && t.wbses.length > 0)
          .forEach(t => {
            wbses.push(...t.wbses);
          });

        this.wbses = this.formWbses(wbses);

        if (this.wbses.length === 0) {
          this.addLevel();
        }

        if (this.wbsTypeData.wbsTypeClient == WbsTypeClients.estimate && this.wbsTypeData.clientId) {
          this.estimatesService
            .getById(this.wbsTypeData.clientId)
            .pipe(takeUntil(this.unsubscribe))
            .subscribe(estimateData => {
              this.estimateInfo = estimateData;
              this.setBreadcrumbs(this.wbsTypeData.name);
            });
        }
      }
    });

    this.systemWbsesFacade.getUpdated$.pipe(takeUntil(this.unsubscribe)).subscribe(updatedWbsType => {
      if (this.wbsTypeData && updatedWbsType) {
        if (this.wbsTypeData.id === updatedWbsType.id) {
          this.setBreadcrumbs(updatedWbsType.name);
        }
      }
    });

    this.translation.langChanges$.pipe(takeUntil(this.unsubscribe)).subscribe(() => {
      if (this.wbsTypeData) {
        this.setBreadcrumbs(this.wbsTypeData.name);
      }
    });

    this.translation.events$
      .pipe(filter(e => e.type === 'translationLoadSuccess'))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(() => {
        if (this.wbsTypeData) {
          this.setBreadcrumbs(this.wbsTypeData.name);
        }
      });
  }

  ngOnDestroy() {
    this.unsubscribe.next();
    this.unsubscribe.complete();
    this._snackbarService.clearEntry();
  }

  get hasWbsError(): boolean {
    return EditingWbsRow.errorId !== '';
  }

  addLevel() {
    if (!this.hasWbsError) {
      this.wbses.forEach(w => {
        w.isExpanded = false;
      });

      const wbs = new WbsVM();
      wbs.workBreakDownTypeId = this.wbsHierarchies[0].id;
      wbs.parentWorkBreakDownId = null;
      wbs.wbsType = this.wbsHierarchies[0];

      const wbsRow = EditingWbsRow.fromWbsVM(wbs);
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
    if (this.wbsTypeData.wbsTypeClient === WbsTypeClients.estimate) {
      this.breadcrumbItems.push([this.estimateInfo.name, '/estimates/' + this.wbsTypeData.clientId]);
      this.breadcrumbItems.push(['WBS', '/estimates/' + this.wbsTypeData.clientId + '/wbs']);
      this.breadcrumbItems.push([libName, '']);
    } else {
      // TODO: Use right path if other than libraries
      this.breadcrumbItems.push([this.translation.translate('wbs.breadcrumbTitle'), '/libraries/wbsType']);
      this.breadcrumbItems.push([libName, '']);
    }
  }

  formWbses(wbses: WbsEntities): EditingWbsRow[] {
    const result: EditingWbsRow[] = [];

    wbses
      .filter(wbs => wbs.parentWorkBreakDownId == null)
      .sort((a, b) => {
        // use FieldUtils.compareFields because it is locale-smart, and can handle smart numeric sorting
        return FieldUtils.compareFields(a, b, this.sortInfos);
        // if (a.code > b.code)
        //   return 1;
        // else if (a.code < b.code)
        //   return -1
        // else if (a.name > b.name)
        //   return 1;
        // else if (a.name < b.name)
        //   return -1;

        // return 0;
      })
      .forEach(wbs => {
        const wbsVM = new WbsVM();
        wbsVM.loadFromDto(wbs);
        wbsVM.wbsType = this.wbsHierarchies[0];

        const wbsRow = EditingWbsRow.fromWbsVM(wbsVM);
        wbsRow.levelNo = 1;
        result.push(wbsRow);
        this.allWbses.push(wbsRow);

        this.formWbes(wbses, wbsRow);
      });

    return result;
  }

  formWbes(wbses: WbsEntities, parentWbs: EditingWbsRow) {
    wbses
      .filter(wbs => wbs.parentWorkBreakDownId === parentWbs.wbs.id)
      .sort((a, b) => {
        if (a.code > b.code) return 1;
        else if (a.code < b.code) return -1;
        else if (a.name > b.name) return 1;
        else if (a.name < b.name) return -1;

        return 0;
      })
      .forEach(wbs => {
        const wbsVM = new WbsVM();
        wbsVM.loadFromDto(wbs);
        wbsVM.parent = parentWbs.wbs;
        wbsVM.wbsType = this.wbsHierarchies[parentWbs.levelNo];

        const wbsRow = EditingWbsRow.fromWbsVM(wbsVM);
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
      let lastModifiedDetails = [];
      lastModifiedDetails = [this.wbsTypeData, ...this.wbsHierarchies].map(h => {
        return {
          lastModified: h.lastModified,
          lastModifiedBy: h.lastModifiedBy
        };
      });
      lastModifiedDetails.push(
        ...this.allWbses
          .filter(wbs => wbs.wbs.lastModified && wbs.wbs.lastModifiedBy)
          .map(h => {
            return {
              lastModified: h.wbs.lastModified,
              lastModifiedBy: h.wbs.lastModifiedBy
            };
          })
      );
      const item = lastModifiedDetails.max((item1, item2) => {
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
      this.wbsSettingsPanel.loadWbsSettingsData(this.wbsSettings, true);
      this.settingsPanel.show();
    }
  }

  onCloseSettings() {
    this.showSettings = false;
    const wbs = this.allWbses.find(w => w.wbsHasError);

    if (wbs) {
      wbs.setFocusOnErrorElement();
    }
  }
}
