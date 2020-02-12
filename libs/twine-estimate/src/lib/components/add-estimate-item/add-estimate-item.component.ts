import { Component, OnInit, EventEmitter, Output, ViewChild, ElementRef, OnDestroy } from '@angular/core';
import { EditingWbsRow, WbsVM } from 'apps/twineui/src/app/viewModel/wbs';
import { WbsEntities, SystemwbsesFacade, CostLibrariesFacade, CostLibraryDto } from '@hcworkspace/twine-persist';
import { takeUntil } from 'rxjs/operators';
import { Subject, combineLatest } from 'rxjs';
import { WbsTypeDto } from 'apps/twineui/src/app/dto/wbstype';

@Component({
  selector: 'hcworkspace-add-estimate-item',
  templateUrl: './add-estimate-item.component.html',
  styleUrls: ['./add-estimate-item.component.scss']
})
export class AddEstimateItemComponent implements OnInit, OnDestroy {
  //Title - Mostly used for checking dynamic height
  @ViewChild('addEstimateItemTitle', { static: false }) addEstimateItemTitle: ElementRef;
  @ViewChild('dropDownFilter', { static: false }) dropDownFilter: ElementRef;
  @ViewChild('takeOffTitle', { static: false }) takeOffTitle: ElementRef;
  @ViewChild('attributesTitle', { static: false }) attributesTitle: ElementRef;
  @ViewChild('btnAddCancel', { static: false }) btnAddCancel: ElementRef;

  costLibraryItems: any[] = staticData;
  @Output() cancelClicked = new EventEmitter();
  @Output() okClicked = new EventEmitter();
  costLibraries: CostLibraryDto[];
  wbsHierarchies = null;
  allWbsTypes = null;
  wbsTypes = null;

  selectedCostLibraryId: string;
  selectedWbsTypeId: string;

  wbses: EditingWbsRow[];
  allWbses: EditingWbsRow[] = [];

  private unsubscribe = new Subject<void>();

  constructor(private systemWbsesFacade: SystemwbsesFacade, private costLibraryFacade: CostLibrariesFacade) { }

  ngOnInit() {
    combineLatest([
      this.costLibraryFacade.allCostlibraries$,
      this.systemWbsesFacade.allSystemWbses$
    ]).pipe(takeUntil(this.unsubscribe)).subscribe(([result1, result2]) => {
      if (result1 && result2 && result1.length > 0 && result2.length > 0) {
        this.costLibraries = result1.filter(oc => oc.isOnline === true).sort((a, b) => a.name.localeCompare(b.name));
        this.allWbsTypes = result2;
        const selectedCostLibrary = this.costLibraries.find(scl => scl.isDefault === true);
        if (selectedCostLibrary != null) {
          this.selectedCostLibraryId = selectedCostLibrary.id;
          this.estimateCostLibraryChanged(this.selectedCostLibraryId);
        }
      }
    });

    this.systemWbsesFacade.getSelectedWbsTypes$.pipe(takeUntil(this.unsubscribe)).subscribe(selectedWbsTypes => {
      if (selectedWbsTypes) {
        this.wbsHierarchies = selectedWbsTypes.filter(f => f.parentWorkBreakDownTypeId != null);

        const wbses: WbsEntities = [];
        this.wbsHierarchies
          .filter(t => t.wbses != null && t.wbses.length > 0)
          .forEach(t => {
            wbses.push(...t.wbses);
          });
        this.wbses = this.formWbses(wbses);
      }
    });

    this.systemWbsesFacade.loadAllSystemWbses();
    this.costLibraryFacade.loadAll();
  }

  ngOnDestroy() {
    this.unsubscribe.next();
    this.unsubscribe.complete();
  }

  estimateCostLibraryChanged(costLibraryId: string) {
    this.selectedCostLibraryId = costLibraryId;
    if (this.costLibraries.length > 0) {
      const costLibrary = this.costLibraries.find(cl => cl.id === costLibraryId);
      if (costLibrary.workBreakdownTypeIds.length > 0) {
        this.wbsTypes = this.allWbsTypes.filter(wbs => costLibrary.workBreakdownTypeIds.indexOf(wbs.id) > -1);
        if (this.wbsTypes.length > 0) {
          this.estimateWbsChanged(this.wbsTypes[0].id);
        }
      }
    }
  }

  estimateWbsChanged(wbsId: string) {
    if (wbsId) {
      const wbsType = this.allWbsTypes.find(wbs => wbs.id === wbsId)
      this.selectedWbsTypeId = wbsId;
      this.systemWbsesFacade.selectWbsTypes(wbsType.rootWorkBreakDownTypeId);
    }
  }

  formWbses(wbses: WbsEntities): EditingWbsRow[] {
    const result: EditingWbsRow[] = [];

    wbses
      .filter(wbs => wbs.parentWorkBreakDownId == null)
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

  get addEstimateItemTitleHeight(): number {

    if (this.addEstimateItemTitle && this.dropDownFilter) {
      const addEstimateItemTitle = (this.addEstimateItemTitle.nativeElement as HTMLElement);
      const dropDownFilter = (this.dropDownFilter.nativeElement as HTMLElement);

      if (addEstimateItemTitle && dropDownFilter) {
        return addEstimateItemTitle.clientHeight + dropDownFilter.clientHeight;
      }
    }
    return 0;
  }

  get takeOffTitleHeight(): number {
    if (this.takeOffTitle) {
      const takeOffTitle = (this.takeOffTitle.nativeElement as HTMLElement);

      if (takeOffTitle) {
        return takeOffTitle.clientHeight;
      }
    }
    return 0;
  }

  get attributesTitleHeight(): number {
    if (this.attributesTitle && this.btnAddCancel) {
      const attributesTitle = (this.attributesTitle.nativeElement as HTMLElement);
      const btnAddCancel = (this.btnAddCancel.nativeElement as HTMLElement);

      if (attributesTitle && btnAddCancel) {
        return attributesTitle.clientHeight + btnAddCancel.clientHeight;
      }
    }
    return 0;
  }

  onAddAttributes() {
    alert('Coming Soon....')
  }
}
