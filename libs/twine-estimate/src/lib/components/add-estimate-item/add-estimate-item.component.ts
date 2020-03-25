import { Component, OnInit, EventEmitter, Output, ViewChild, ElementRef, OnDestroy } from '@angular/core';
import { SystemwbsesFacade, CostLibrariesFacade, CostLibraryDto, WbsTypeEntities } from '@hcworkspace/twine-persist';
import { takeUntil } from 'rxjs/operators';
import { Subject, combineLatest, identity } from 'rxjs';
import { CostLibraryService } from 'libs/twine-persist/src/lib/costlibraries/services/costlibrary.service';
import { AddEstimateItem, EstimateWbsItem, EstimateTakeOffItem, TakeOffItem } from './add-estimate-item';
import { Key } from '@grapecity/wijmo';
import { TextInputLogic } from 'libs/twine-libraries/src/lib/common/textinput/TextInputLogic';
import { CostCenterDto } from 'apps/twineui/src/app/dto/costcenter';

@Component({
  selector: 'hcworkspace-add-estimate-item',
  templateUrl: './add-estimate-item.component.html',
  styleUrls: ['./add-estimate-item.component.scss']
})
export class AddEstimateItemComponent implements OnInit, OnDestroy {
  //Title - Mostly used for checking dynamic height
  // @ViewChild('addEstimateItemTitle', { static: false }) addEstimateItemTitle: ElementRef;
  // @ViewChild('dropDownFilter', { static: false }) dropDownFilter: ElementRef;
  // @ViewChild('takeOffTitle', { static: false }) takeOffTitle: ElementRef;
  // @ViewChild('attributesTitle', { static: false }) attributesTitle: ElementRef;
  // @ViewChild('btnAddCancel', { static: false }) btnAddCancel: ElementRef;
  @ViewChild('divTakeOffList', { static: false }) divTakeOffList: ElementRef;

  @Output() cancelClicked = new EventEmitter();
  @Output() okClicked = new EventEmitter<TakeOffItem>();

  loaded = false;
  costLibraryItems: EstimateTakeOffItem[] = [];
  costLibraries: CostLibraryDto[] = [];
  wbsHierarchies: WbsTypeEntities;
  allWbsTypes: WbsTypeEntities;
  wbsTypes: WbsTypeEntities;
  selectedCostLibraryId: string;
  selectedCostCenterId: string;
  selectedWbsTypeId: string;
  selectedCostLibraryItems: EstimateTakeOffItem[] = [];
  flatWbses: EstimateWbsItem[] = [];
  wbses: EstimateWbsItem[] = [];
  leafWbsHierarchyId: string;
  selectedEstimateWbsItem: EstimateWbsItem;
  selectedParentEstimateWbsItems: EstimateWbsItem[] = [];
  private unsubscribe = new Subject<void>();
  private subjectCount = new Subject<Number>();
  private count: number = 0;
  itemsLoaded: boolean = false;

  takeOffList: EstimateTakeOffItem[] = [];

  //---------for Drag and Drop---------
  draggedData: EstimateTakeOffItem;

  //-----------for Multiselect-----------
  selectedIndexes: EstimateTakeOffItem[] = [];
  previouslySelected: EstimateTakeOffItem;
  costCenter: CostCenterDto;
  constructor(private systemWbsesFacade: SystemwbsesFacade, private costLibraryFacade: CostLibrariesFacade, private costLibraryService: CostLibraryService) { }

  ngOnInit() {

    combineLatest([
      this.costLibraryFacade.allCostlibraries$,
      this.systemWbsesFacade.allSystemWbses$
    ]).pipe(takeUntil(this.unsubscribe)).subscribe(([result1, result2]) => {
      if (this.loaded && result1 && result2 && result1.length > 0 && result2.length > 0) {
        this.costLibraries = result1.filter(oc => oc.isOnline === true).sort((a, b) => a.name.localeCompare(b.name));
        this.allWbsTypes = result2;
        const selectedCostLibrary = this.costLibraries.find(scl => scl.isDefault === true);
        if (selectedCostLibrary != null) {
          this.estimateCostLibraryChanged(selectedCostLibrary.id);
        }
      }
    });

    this.systemWbsesFacade.getSelectedWbsTypes$.pipe(takeUntil(this.unsubscribe)).subscribe(selectedWbsTypes => {
      if (this.loaded) {
        this.subjectCount.next(--this.count);
        if (selectedWbsTypes && selectedWbsTypes.length > 0) {
          this.wbsHierarchies = selectedWbsTypes.filter(f => f.parentWorkBreakDownTypeId != null);

          if (this.wbsHierarchies && this.wbsHierarchies.length > 0) {
            this.leafWbsHierarchyId = this.wbsHierarchies[this.wbsHierarchies.length - 1].id;
          }

          this.flatWbses = [];
          let parentWbsIds: string[] = [];
          let wbsHierarchies = this.wbsHierarchies
            .filter(t => t.wbses != null && t.wbses.length > 0)
            .sort((a, b) => b.order - a.order);

          if (wbsHierarchies && wbsHierarchies.length > 0 && wbsHierarchies[0].id === this.leafWbsHierarchyId) {
            wbsHierarchies.forEach(t => {
              let t_wbses = t.wbses;

              if (parentWbsIds && parentWbsIds.length > 0) {
                t_wbses = t_wbses.filter(wbs => parentWbsIds.indexOf(wbs.id) > -1);
                parentWbsIds = [];
              }

              t_wbses.forEach(wbs => {
                this.flatWbses.push(EstimateWbsItem.fromDto(wbs));

                if (wbs.parentWorkBreakDownId != null) {
                  parentWbsIds.push(wbs.parentWorkBreakDownId)
                }
              });
            });
          }

          if (this.flatWbses.length > 0) {
            this.wbses = this.formWbses(this.flatWbses);
          } else {
            this.selectedCostLibraryItems = this.costLibraryItems;
          }
        }
      }
    });

    AddEstimateItem.wbsItem.pipe(takeUntil(this.unsubscribe)).subscribe(estimateWbsItem => {
      this.selectedIndexes = [];
      this.previouslySelected = undefined;

      if (this.selectedEstimateWbsItem) {
        this.selectedEstimateWbsItem.isSelected = false;
      }

      this.selectedParentEstimateWbsItems.forEach(spw => spw.isSelected = false);
      if (estimateWbsItem.parentWorkBreakDownId) { this.parentWbsItemSelection(estimateWbsItem.parentWorkBreakDownId); }

      estimateWbsItem.isSelected = true;
      this.selectedEstimateWbsItem = estimateWbsItem;
      this.selectedCostLibraryItems = this.costLibraryItems.filter(clItem => {
        let workBreakDownIds = [];
        Object.keys(clItem.workBreakDownIds).forEach(key => {
          let wbsId = clItem.workBreakDownIds[key];
          workBreakDownIds.push(wbsId)
        })
        return workBreakDownIds.indexOf(this.selectedEstimateWbsItem.id) > -1;
      });
    });

    this.subjectCount.pipe(takeUntil(this.unsubscribe)).subscribe(value => {
      this.itemsLoaded = value > 0;
    });

    this.systemWbsesFacade.loadAllSystemWbses();
    //this.costLibraryFacade.loadAll();
    this.costLibraryFacade.costLibrariesWithCostCenters();
    this.loaded = true;
  }

  ngOnDestroy() {
    this.unsubscribe.next();
    this.unsubscribe.complete();
  }

  initialize() {
    // this.systemWbsesFacade.loadAllSystemWbses();
    // this.costLibraryFacade.loadAll();
    // this.loaded = true;
    setTimeout(() => {
      let button = document.getElementById('addEstimateItemCostLibrariesButton');
      if (button) {
        button.focus();
      }
    }, 0);
  }

  clear() {
    this.loaded = false;
    this.costLibraryItems = [];
    this.costLibraries = [];
    this.wbsHierarchies = [];
    this.allWbsTypes = [];
    this.wbsTypes = [];
    this.selectedCostLibraryId = undefined;
    this.selectedWbsTypeId = undefined;
    this.selectedCostLibraryItems = [];
    this.wbses = [];
    this.leafWbsHierarchyId = undefined;
    this.takeOffList = [];
    this.draggedData = undefined;
  }

  parentWbsItemSelection(parentId: string) {
    let parentEstWbsItem = this.flatWbses.find(fw => fw.id === parentId);
    if (parentEstWbsItem) {
      this.selectedParentEstimateWbsItems.push(parentEstWbsItem);
      parentEstWbsItem.isSelected = true;
      if (parentEstWbsItem.parentWorkBreakDownId) {
        this.parentWbsItemSelection(parentEstWbsItem.parentWorkBreakDownId)
      }
    }
  }

  estimateCostLibraryChanged(Id: string) {
    let costLibraryId: string;
    if (Id.includes('@')) {
      let selectedId = Id.split('@');
      costLibraryId = selectedId[0];
      this.selectedCostCenterId = selectedId[1];
    }
    else
      costLibraryId = Id;

    if (this.selectedCostLibraryId !== costLibraryId) {
      this.selectedCostLibraryId = costLibraryId;
      const costLibrary = this.costLibraries.find(cl => cl.id === costLibraryId);
      if (costLibrary) {
        if (costLibrary.workBreakdownTypeIds && costLibrary.workBreakdownTypeIds.length > 0) {
          this.wbsTypes = this.allWbsTypes.filter(wbs => costLibrary.workBreakdownTypeIds.indexOf(wbs.id) > -1);
          if (this.wbsTypes && this.wbsTypes.length > 0) {
            this.estimateWbsChanged(this.wbsTypes[0].id, true);
          }
        }
        else {
          this.wbsTypes = [];
          this.estimateWbsChanged(undefined, true);
        }
      }

      this.costLibraryItems = [];
      this.subjectCount.next(++this.count);
      this.costLibraryService.getLibraryForSpreadsheet(this.selectedCostLibraryId).pipe(takeUntil(this.unsubscribe)).subscribe(allCostLibraryItems => {
        this.subjectCount.next(--this.count);
        if (allCostLibraryItems && allCostLibraryItems.items && allCostLibraryItems.items.length > 0) {
          allCostLibraryItems.items.forEach(item => {
            this.costLibraryItems.push(EstimateTakeOffItem.fromDto(item))
          });
          if (this.wbsTypes.length === 0) {
            this.selectedCostLibraryItems = this.costLibraryItems;
          }
        }
      });
    }
  }

  estimateWbsChanged(wbsId: string, refresh: boolean = false) {
    if (this.selectedWbsTypeId === wbsId && !refresh) { return }

    this.selectedWbsTypeId = wbsId;
    this.selectedCostLibraryItems = [];
    this.selectedEstimateWbsItem = undefined;
    this.selectedIndexes = [];
    this.previouslySelected = undefined;
    this.wbses = [];
    this.flatWbses = [];

    if (wbsId) {
      const wbsType = this.allWbsTypes.find(wbs => wbs.id === wbsId)

      if (wbsType) {
        this.systemWbsesFacade.selectWbsTypes(wbsType.rootWorkBreakDownTypeId);
        this.subjectCount.next(++this.count);
      }
    }
  }

  formWbses(wbses: EstimateWbsItem[]): EstimateWbsItem[] {
    const result: EstimateWbsItem[] = [];
    wbses
      .filter(wbs => wbs.parentWorkBreakDownId == null)
      .forEach(wbs => {
        wbs.levelNo = 1;
        result.push(wbs);
        this.formWbes(wbses, wbs);
      });

    return result;
  }

  formWbes(wbses: EstimateWbsItem[], parentWbs: EstimateWbsItem) {
    wbses
      .filter(wbs => wbs.parentWorkBreakDownId === parentWbs.id)
      .forEach(wbs => {
        wbs.levelNo = parentWbs.levelNo + 1;
        parentWbs.children.push(wbs);
        this.formWbes(wbses, wbs);
      });
  }

  //Don't delete it useful for responsive design
  // get addEstimateItemTitleHeight(): number {

  //   if (this.addEstimateItemTitle && this.dropDownFilter) {
  //     const addEstimateItemTitle = (this.addEstimateItemTitle.nativeElement as HTMLElement);
  //     const dropDownFilter = (this.dropDownFilter.nativeElement as HTMLElement);

  //     if (addEstimateItemTitle && dropDownFilter) {
  //       return addEstimateItemTitle.clientHeight + dropDownFilter.clientHeight;
  //     }
  //   }
  //   return 0;
  // }

  // get takeOffTitleHeight(): number {
  //   if (this.takeOffTitle) {
  //     const takeOffTitle = (this.takeOffTitle.nativeElement as HTMLElement);

  //     if (takeOffTitle) {
  //       return takeOffTitle.clientHeight;
  //     }
  //   }
  //   return 0;
  // }

  // get attributesTitleHeight(): number {
  //   if (this.attributesTitle && this.btnAddCancel) {
  //     const attributesTitle = (this.attributesTitle.nativeElement as HTMLElement);
  //     const btnAddCancel = (this.btnAddCancel.nativeElement as HTMLElement);

  //     if (attributesTitle && btnAddCancel) {
  //       return attributesTitle.clientHeight + btnAddCancel.clientHeight;
  //     }
  //   }
  //   return 0;
  // }

  onAddAttributes() {
    alert('Coming Soon....')
  }

  onKeyAddAttributes(event: KeyboardEvent) {
    if (event.keyCode === Key.Space || event.keyCode === Key.Enter) {
      this.onAddAttributes();
    }
  }

  addItemToTakeOff(items: EstimateTakeOffItem[]) {
    let code = '';
    if (this.selectedEstimateWbsItem && this.selectedEstimateWbsItem.code) {
      code = this.selectedEstimateWbsItem.code.trim() + ':'
    }
    this.takeOffList.push(...items.map(item => {
      let result: EstimateTakeOffItem = {
        ...item,
        descriptionLogic: new TextInputLogic(),
        code: `${code}${item.code}`.trim(),
        divElement: undefined
      }
      result.descriptionLogic.setInitialValue(result.description);
      return result;
    }));

    setTimeout(() => {
      if (this.divTakeOffList && this.divTakeOffList.nativeElement) {
        let element = (this.divTakeOffList.nativeElement as HTMLElement);
        element.scrollTop = element.scrollHeight;
      }
    }, 0)
  }

  onKeypressPreventDefault(event: KeyboardEvent) {
    event.preventDefault();
    event.stopPropagation();
  }

  onKeyupSelectedItems(event: KeyboardEvent, item: EstimateTakeOffItem, index: number) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      if (this.selectedIndexes.length === 0)
        this.onRowSelection(item, event);
      this.addItemToTakeOff(this.selectedIndexes);
    }

    if (event.keyCode === Key.Up || (event.shiftKey && event.keyCode === Key.Tab)) {
      if (index > 0) {
        event.preventDefault();
        let selectedCostLibraryItem = this.selectedCostLibraryItems[index - 1];
        if ((event.shiftKey && event.keyCode != Key.Tab) || event.ctrlKey) {
          this.onRowSelection(this.selectedCostLibraryItems[index - 1], event);
        }
        else {
          this.selectedIndexes = [selectedCostLibraryItem];
          this.previouslySelected = selectedCostLibraryItem;
        }
        let element = selectedCostLibraryItem.divElement;
        if (element) {
          element.nativeElement.focus();
        }
      }
    }

    if (event.keyCode === Key.Down || (event.keyCode === Key.Tab && !event.shiftKey)) {
      if (index < (this.selectedCostLibraryItems.length - 1)) {
        event.preventDefault();
        if (this.selectedCostLibraryItems && index < this.selectedCostLibraryItems.length) {
          let selectedCostLibraryItem = this.selectedCostLibraryItems[index + 1];

          if (event.shiftKey || event.ctrlKey) {
            this.onRowSelection(this.selectedCostLibraryItems[index + 1], event);
          }
          else {
            this.selectedIndexes = [selectedCostLibraryItem];
            this.previouslySelected = selectedCostLibraryItem;
          }
          let element = selectedCostLibraryItem.divElement;

          if (element) {
            element.nativeElement.focus();
          }
        }
      }
    }
  }

  //---------for Drag and Drop---------
  onDrag(event, item) {
    //event.dataTransfer.addElement(item.length);
    event.dataTransfer.dropEffect = "copy";
    if (this.selectedIndexes.indexOf(item) === -1) {
      this.selectedIndexes = [];
      this.selectedIndexes.push(item);
    }
  }

  drop(event) {
    event.preventDefault();
    if (this.selectedIndexes && this.selectedIndexes.length > 0) {
      this.addItemToTakeOff(this.selectedIndexes);
      this.selectedIndexes = [];
    }
  }

  allowDrop(ev) {
    ev.preventDefault();
  }

  //-----------for Multiselect------------
  onRowSelection(item, event) {
    if (event.shiftKey) {
      let firstIndex = this.selectedCostLibraryItems.indexOf(this.previouslySelected != undefined ? this.previouslySelected : this.selectedCostLibraryItems[0]);
      let lastIndex = this.selectedCostLibraryItems.indexOf(item);
      this.selectedIndexes = [];
      this.selectedIndexes = this.selectedCostLibraryItems.slice(firstIndex > lastIndex ? lastIndex : firstIndex, lastIndex > firstIndex ? lastIndex + 1 : firstIndex + 1);
    }
    else if (event.ctrlKey) {
      if (this.selectedIndexes.indexOf(item) === -1) {
        this.selectedIndexes.push(item);
        this.previouslySelected = item;
      }
      else {
        this.selectedIndexes.remove(item);
        this.selectedIndexes = [...this.selectedIndexes];
      }
    }
    else {
      this.selectedIndexes = [];
      this.selectedIndexes.push(item);
      this.previouslySelected = item;
    }
  }

  addItemToTakeOffOnDoubleClick(item: EstimateTakeOffItem) {
    this.addItemToTakeOff([item]);
  }

  getRemovedTakeOffItem(item: EstimateTakeOffItem) {
    if (item) {
      this.takeOffList.remove(item);
    }
  }

  onKeyDownSelectedTakeOffItems(event: KeyboardEvent, index: number) {
    if (event.keyCode === Key.Up) {
      if (index > 0) {
        let element = this.takeOffList[index - 1].divElement;

        if (element) {
          element.nativeElement.focus();
        }
      }
    }

    if (event.keyCode === Key.Down) {
      if (this.takeOffList && index < this.takeOffList.length) {
        let element = this.takeOffList[index + 1].divElement;

        if (element) {
          element.nativeElement.focus();
        }
      }
    }
  }

  onAddTakeOffItems(event) {
    if (this.takeOffList && this.takeOffList.length > 0) {
      let takeoffItemsList: TakeOffItem = new TakeOffItem();
      takeoffItemsList.CostCenterId = this.selectedCostCenterId;
      takeoffItemsList.TakeOffItems = this.takeOffList;
      this.okClicked.emit(takeoffItemsList);
      this.takeOffList = [];
    }
  }

  get addButtonDisabled() {
    if (this.takeOffList && this.takeOffList.length > 0) {
      return this.takeOffList.any(t => t.descriptionLogic.hasError);;
    }
    return true;
  }

  clearSelection() {
    this.selectedIndexes = [];
    this.previouslySelected = undefined;
  }
}
