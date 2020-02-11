import { Component, OnInit, EventEmitter, Output, ViewChild, ElementRef, OnDestroy } from '@angular/core';
import { EditingWbsRow, WbsVM } from 'apps/twineui/src/app/viewModel/wbs';
import { WbsEntities, SystemwbsesFacade } from '@hcworkspace/twine-persist';
import { takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';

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

  @Output() cancelClicked = new EventEmitter();
  @Output() okClicked = new EventEmitter();

  costLibraries: any[] = [{
    id: '1',
    name: 'Sample Cost Library'
  },
  {
    id: '2',
    name: 'Cost Library [1]'
  },
  {
    id: '3',
    name: 'Cost Library [2]'
  },
  {
    id: '4',
    name: 'Cost Library [3]'
  }]

  wbsHierarchies: any[] = [{
    id: '1',
    name: 'WorkBreakdown Structure [1]'
  }, {
    id: '2',
    name: 'WorkBreakdown Structure [2]'
  }, {
    id: '3',
    name: 'WorkBreakdown Structure [3]'
  }, {
    id: '4',
    name: 'WorkBreakdown Structure [4]'
  }]


  wbses: EditingWbsRow[];
  allWbses: EditingWbsRow[] = [];

  private unsubscribe = new Subject<void>();

  constructor(private systemWbsesFacade: SystemwbsesFacade) { }

  ngOnInit() {
    this.systemWbsesFacade.loadAllSystemWbses();
    this.systemWbsesFacade.allSystemWbses$.pipe(takeUntil(this.unsubscribe)).subscribe(result => {
      if (result) {
        this.systemWbsesFacade.clearSelectedWbsTypes();
        const mf = result.filter(wbs => wbs.name === 'Master Format');
        if(mf.length > 0){
        this.systemWbsesFacade.selectWbsTypes(mf[0].rootWorkBreakDownTypeId);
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
  }

  ngOnDestroy() {
    this.unsubscribe.next();
    this.unsubscribe.complete();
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
