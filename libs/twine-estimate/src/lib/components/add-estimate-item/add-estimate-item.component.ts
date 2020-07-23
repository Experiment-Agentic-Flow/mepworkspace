import { Component, OnInit, EventEmitter, Input, Output, ViewChild, ElementRef, OnDestroy } from '@angular/core';
import { Key } from '@grapecity/wijmo';
import { TranslocoService } from '@ngneat/transloco';
import { Guid } from 'guid-typescript';
import { Subject, combineLatest, Observable } from 'rxjs';
import { takeUntil, take } from 'rxjs/operators';

import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import {
  SystemwbsesFacade,
  CostLibrariesFacade,
  CostLibraryService,
  CostLibraryDto,
  WbsTypeEntities,
  CostCenterDto, WbsTypeClients, WbsTypeDto, ItemDto,
  WbsTypeService,
  WbsDto,
  WbsService,
  FeatureFacade
} from '@hcworkspace/twine-persist';
import {
  ConfirmModalData, NumberConfig, BsConfirmModalComponent, TextInputLogic, TextInputLogicMode
} from '@hcworkspace/twine-libraries';

import { AddEstimateWbsItem, AddEstimateTakeOffItem, AddEstimateItemUserAppData } from '../../models/estimate-model';

//import { WbsTypeDto } from 'libs/twine-persist/src/lib/wbses/models/wbstype.model';
import { Attribute } from './attributes/models/attribute';
import { UserAppDataViewModel } from '../../models/user-app-data-model';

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

  @Input() set attributeWbsTypeIds(value: string[]) {
    this._attributeWbsTypeIds = value;
    this.updateSelectedAttributes();
  }
  get attributeWbsTypeIds() {
    return this._attributeWbsTypeIds;
  }
  private _attributeWbsTypeIds: string[] = [];

  @Input() estimateId: string;

  @Output() cancelClicked = new EventEmitter<[AddEstimateTakeOffItem[], string[]]>();
  @Output() okClicked = new EventEmitter<[AddEstimateTakeOffItem[], string[]]>();
  @Output() selectedTakeOffItemEvent = new EventEmitter<AddEstimateTakeOffItem>();

  loaded = false;
  costLibraryItems: AddEstimateTakeOffItem[] = [];
  costLibraries: CostLibraryDto[] = [];
  wbsHierarchies: WbsTypeEntities;
  allTopWbsTypes: WbsTypeEntities;
  allWbsTypes: WbsTypeDto[];
  allWbsDtos: WbsDto[];
  showAttributeChoices: boolean = false;
  attributes: Attribute[] = [];
  wbsTypes: WbsTypeEntities;
  addEstimateItemUserAppData: AddEstimateItemUserAppData = new AddEstimateItemUserAppData();
  userAppData: UserAppDataViewModel = new UserAppDataViewModel();
  selectedCostLibraryItems: AddEstimateTakeOffItem[] = [];
  flatWbses: AddEstimateWbsItem[] = [];
  wbses: AddEstimateWbsItem[] = [];
  leafWbsHierarchyId: string;
  selectedEstimateWbsItem: AddEstimateWbsItem;
  selectedParentEstimateWbsItems: AddEstimateWbsItem[] = [];
  private unsubscribe = new Subject<void>();
  private subjectCount = new Subject<Number>();
  private count: number = 0;
  private attributesCount = 0;
  itemsLoaded: boolean = false;
  takeOffList: AddEstimateTakeOffItem[] = [];
  allWbsTypes$: Observable<WbsTypeDto[]>;
  allWbsDtos$: Observable<WbsDto[]>;
  selectedTakeOffItemIndex: number = -1;
  featureFlagData$ = this.featureFacade.featureFlagData$;

  //---------for Drag and Drop---------
  draggedData: AddEstimateTakeOffItem;

  //-----------for Multiselect-----------
  selectedIndexes: AddEstimateTakeOffItem[] = [];
  previouslySelected: AddEstimateTakeOffItem;
  costCenter: CostCenterDto;

  constructor(
    private systemWbsesFacade: SystemwbsesFacade,
    private costLibraryFacade: CostLibrariesFacade,
    private costLibraryService: CostLibraryService,
    private wbsTypeService: WbsTypeService,
    private wbsService: WbsService,
    private applicationSettingsFacade: ApplicationSettingsFacade,
    private featureFacade: FeatureFacade,
    private translation: TranslocoService
  ) {
    this.numberConfig.minimumValue = 1;
    this.numberConfig.maximumValue = 10;
    this.numberConfig.logic = new TextInputLogic(TextInputLogicMode.Integer);
    this.numberConfig.logic.setInitialValue(this.numberConfig.minimumValue);
  }

  ngOnInit() {
    // Need to use the service directly to get all the wbs types.
    // The facade/persist doesn't seem to support getting multiple wbs type hierarchies separately.
    this.allWbsTypes$ = this.wbsTypeService.getWbsTypes();
    this.allWbsDtos$ = this.wbsService.getWbses();

    combineLatest([
      this.costLibraryFacade.allCostlibraries$,
      this.systemWbsesFacade.allSystemWbses$,
      this.allWbsTypes$,
      this.allWbsDtos$,
      this.applicationSettingsFacade.userAppData$
    ])
      .pipe(take(1))
      .subscribe(([costLibraries, wbsTypes, allWbsTypes, allWbsDtos, userAppDataDto]) => {
        this.costLibraries = costLibraries
          .filter(oc => oc.isOnline === true)
          .sort((a, b) => a.name.localeCompare(b.name));

        //allSystemWbses$ are only the top level types now, but will leave the filter in place in case it changes back to all wbs types again
        this.allTopWbsTypes = wbsTypes.filter(
          wt =>
            wt.parentWorkBreakDownTypeId == null &&
            // Include all estimate WBSes for now; project-specific only in the future
            (wt.wbsTypeClient == WbsTypeClients.system || (wt.wbsTypeClient == WbsTypeClients.estimate && wt.clientId == this.estimateId))
        );
        this.allWbsTypes = allWbsTypes;

        this.allWbsDtos = allWbsDtos;

        this.userAppData.loadFromDto(userAppDataDto);
        if (this.userAppData && this.userAppData.value && this.userAppData.value.estimateTakeoffItemsPickWindow) {
          this.addEstimateItemUserAppData = new AddEstimateItemUserAppData(
            this.userAppData.value.estimateTakeoffItemsPickWindow
          );
        }

        this.applyUserAppData();

        //system wbstypes, and this estimate's wbstypes
        this.attributes = [];
        this.allTopWbsTypes.forEach(wbsType => {
          if (wbsType.wbsTypeClient == WbsTypeClients.system || 
              (wbsType.wbsTypeClient == WbsTypeClients.estimate && wbsType.clientId == this.estimateId))
          {
            let attribute = new Attribute(wbsType, this.allWbsTypes, this.allWbsDtos);
            attribute.included = false; //TODO: include if this wbs type is in saved list
            this.attributes.push(attribute);
          }
        });

        // Fix for build server error: An error was thrown in afterAll
        this.attributes.sort((a, b) =>
          a && a.wbsType && a.wbsType.name && b && b.wbsType && b.wbsType.name
            ? a.wbsType.name.compareAlphaNumeric(b.wbsType.name)
            : 0
        );

        // Apply selected
        this.updateSelectedAttributes();
        this.updateSelectedAttributesCount();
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
                this.flatWbses.push(new AddEstimateWbsItem(wbs));

                if (wbs.parentWorkBreakDownId != null) {
                  parentWbsIds.push(wbs.parentWorkBreakDownId);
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

    AddEstimateWbsItem.wbsItem.pipe(takeUntil(this.unsubscribe)).subscribe(estimateWbsItem => {
      this.selectedIndexes = [];
      this.previouslySelected = undefined;

      if (this.selectedEstimateWbsItem) {
        this.selectedEstimateWbsItem.isSelected = false;
      }

      this.selectedParentEstimateWbsItems.forEach(spw => (spw.isSelected = false));
      if (estimateWbsItem.parentWorkBreakDownId) {
        this.parentWbsItemSelection(estimateWbsItem.parentWorkBreakDownId);
      }

      estimateWbsItem.isSelected = true;
      this.selectedEstimateWbsItem = estimateWbsItem;
      this.selectedCostLibraryItems = this.costLibraryItems.filter(clItem => {
        let workBreakDownIds = [];
        Object.keys(clItem.workBreakDownIds).forEach(key => {
          let wbsId = clItem.workBreakDownIds[key];
          workBreakDownIds.push(wbsId);
        });
        return workBreakDownIds.indexOf(this.selectedEstimateWbsItem.id) > -1;
      });
    });

    this.subjectCount.pipe(takeUntil(this.unsubscribe)).subscribe(value => {
      this.itemsLoaded = value > 0;
    });

    this.costLibraryFacade.costLibrariesWithCostCenters();
    this.loaded = true;

    /*
    window.setTimeout(() => {
      //get the wbs types children
      this.allTopWbsTypes.forEach( topType => {
        this.systemWbsesFacade.selectWbsTypes(topType.id);
        this.systemWbsesFacade.getSelectedWbsTypes$.pipe(takeUntil(this.unsubscribe)).subscribe(wt => {
          if (wt && wt.length)
            //console.log("child wbs types for " + topType.name, wbsTypes.filter( wt => !!wt.parentWorkBreakDownTypeId));
            console.log("child wbs types for " + topType.name, wt);
        });
      });
    }, 1000);
    */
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
    this.allTopWbsTypes = [];
    this.wbsTypes = [];
    this.addEstimateItemUserAppData = new AddEstimateItemUserAppData();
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
        this.parentWbsItemSelection(parentEstWbsItem.parentWorkBreakDownId);
      }
    }
  }

  estimateCostLibraryChanged(id: string, fromUserAppData: boolean = false) {
    let costLibraryId: string;
    let costCenterId: string;

    if (id.includes('@')) {
      let selectedId = id.split('@');
      costLibraryId = selectedId[0];
      costCenterId = selectedId[1];
    } else {
      costLibraryId = id;
      costCenterId = undefined;
    }

    if (
      fromUserAppData ||
      this.addEstimateItemUserAppData.selectedCostLibraryId !== costLibraryId ||
      this.addEstimateItemUserAppData.selectedCostCenterId !== costCenterId
    ) {
      this.addEstimateItemUserAppData.selectedCostLibraryId = costLibraryId;
      this.addEstimateItemUserAppData.selectedCostCenterId = costCenterId;
      const costLibrary = this.costLibraries.find(cl => cl.id === costLibraryId);
      if (costLibrary) {
        if (costLibrary.workBreakdownTypeIds && costLibrary.workBreakdownTypeIds.length > 0) {
          let wbsTypes = this.allTopWbsTypes.filter(wbs => costLibrary.workBreakdownTypeIds.indexOf(wbs.id) > -1);
          this.wbsTypes = wbsTypes.filter(i => i.isOnline);
          if (this.wbsTypes && this.wbsTypes.length > 0) {
            let wbsType;

            if (fromUserAppData && this.addEstimateItemUserAppData.selectedWbsTypeId) {
              wbsType = this.wbsTypes.find(wt => wt.id === this.addEstimateItemUserAppData.selectedWbsTypeId);
            }

            if (!wbsType) {
              wbsType = this.wbsTypes[0];
            }

            this.estimateWbsChanged(wbsType.id, true);
          }
        } else {
          this.wbsTypes = [];
          this.estimateWbsChanged(undefined, true);
        }

        this.costLibraryItems = [];
        this.subjectCount.next(++this.count);
        this.costLibraryService
          .getLibraryForSpreadsheet(costLibraryId)
          .pipe(takeUntil(this.unsubscribe))
          .subscribe(allCostLibraryItems => {
            this.subjectCount.next(--this.count);
            if (allCostLibraryItems && allCostLibraryItems.items && allCostLibraryItems.items.length > 0) {
              allCostLibraryItems.items.forEach(item => {
                this.costLibraryItems.push(AddEstimateTakeOffItem.fromItemDto(item, costCenterId));
              });
              if (this.wbsTypes.length === 0) {
                this.selectedCostLibraryItems = this.costLibraryItems;
              }
            }
          });
      }
    }
  }

  estimateWbsChanged(wbsId: string, refresh: boolean = false) {
    if (this.addEstimateItemUserAppData.selectedWbsTypeId === wbsId && !refresh) {
      return;
    }

    this.addEstimateItemUserAppData.selectedWbsTypeId = wbsId;
    this.selectedCostLibraryItems = [];
    this.selectedEstimateWbsItem = undefined;
    this.selectedIndexes = [];
    this.previouslySelected = undefined;
    this.wbses = [];
    this.flatWbses = [];

    if (wbsId) {
      const wbsType = this.allTopWbsTypes.find(wbs => wbs.id === wbsId);

      if (wbsType) {
        this.systemWbsesFacade.selectWbsTypes(wbsType.rootWorkBreakDownTypeId);
        this.subjectCount.next(++this.count);
      }
    }
    if (!this.userAppData.value) this.userAppData.value = { estimateTakeoffItemsPickWindow: undefined, settings: {} };

    this.userAppData.value.estimateTakeoffItemsPickWindow = this.addEstimateItemUserAppData;
    this.applicationSettingsFacade.saveUserAppSettings(this.userAppData.toDto());
  }

  formWbses(wbses: AddEstimateWbsItem[]): AddEstimateWbsItem[] {
    const result: AddEstimateWbsItem[] = [];
    wbses
      .filter(wbs => wbs.parentWorkBreakDownId == null)
      .sort((a, b) => {
        if (a.code > b.code) return 1;
        else if (a.code < b.code) return -1;
        else if (a.name > b.name) return 1;
        else if (a.name < b.name) return -1;

        return 0;
      })
      .forEach(wbs => {
        wbs.levelNo = 1;
        result.push(wbs);
        this.formWbes(wbses, wbs);
      });

    return result;
  }

  formWbes(wbses: AddEstimateWbsItem[], parentWbs: AddEstimateWbsItem) {
    wbses
      .filter(wbs => wbs.parentWorkBreakDownId === parentWbs.id)
      .sort((a, b) => {
        if (a.code > b.code) return 1;
        else if (a.code < b.code) return -1;
        else if (a.name > b.name) return 1;
        else if (a.name < b.name) return -1;

        return 0;
      })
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

  updateSelectedAttributes() {
    /* This only includes. We must both include or exclude this.attributes based on contents of this.attributeWbsTypeIds
    if (this.attributeWbsTypeIds && this.attributeWbsTypeIds.length) {
      this.attributeWbsTypeIds.forEach(tid => {
        let attr = this.attributes.firstOrDefault(at => at.wbsType && at.wbsType.id === tid);
        if (attr) {
          attr.included = true;
        }
      });
    }
    */

    if (this.attributes) {
      this.attributes.forEach(a => {
        a.included = this.attributeWbsTypeIds && this.attributeWbsTypeIds.includes(a.wbsType.id);
      });
    }
  }

  updateSelectedAttributesCount() {
    let c = 0;

    if (!this.attributes)
      return;
 
    this.attributes.forEach(choice => {
      if (choice.included) {
        ++c;
      }
    });

    this.attributesCount = c;
  }

  updateAttributeWbsTypeIds() {
    let index = 0;

    if (!this.attributes)
      return;

    this.attributes.forEach(choice => {
      if (choice.included) {
        this.attributeWbsTypeIds[index] = choice.wbsType.id;
        ++index;
      }
    });

    this.attributeWbsTypeIds.splice(index);
  }

  handleClickAttribute(index: number) {
    this.attributes[index].included = !this.attributes[index].included;

    //newly added ones should be initially expanded
    if (this.attributes[index].included) {
      this.attributes[index].expanded = true;
    }

    this.updateAttributeWbsTypeIds();
    this.updateSelectedAttributesCount();
    this.showAttributeChoices = false;
  }

  onKeyDownAttribute(event: KeyboardEvent, index: number) {
    if (event.code == "Enter" || event.code == "Space") {
      this.handleClickAttribute(index);
    }
    else if (event.code == "ArrowDown" && index < this.attributes.length - 1) {
      let att = document.getElementById("attribute-choice-" + (index + 1));
      if (att) {
        event.preventDefault();
        event.stopPropagation();
        event.cancelBubble = true;
        att.focus();
      }
    }
    else if (event.code == "ArrowUp" && index > 0) {
      let att = document.getElementById("attribute-choice-" + (index - 1));
      if (att) {
        event.preventDefault();
        event.stopPropagation();
        event.cancelBubble = true;
        att.focus();
      }
    }
    else if (event.code == "Escape") {
      this.showAttributeChoices = false;
    }
  }

  onAddAttributes() {
    this.showAttributeChoices = !this.showAttributeChoices;

    setTimeout(() => {
      let ac = document.getElementById("attribute-choice-0");
      if (ac) {
        ac.focus();
      }
    }, 200);
  }

  onKeyAddAttributes(event: KeyboardEvent) {
    if (event.keyCode === Key.Space || event.keyCode === Key.Enter) {
      if (event.preventDefault)
        event.preventDefault();
      if (event.stopPropagation)
        event.stopPropagation();
      this.onAddAttributes();
    }
  }

  onBlurAttributeChoice() {
    setTimeout(() => {
      let focusedElement = document.activeElement;
      if (focusedElement && !focusedElement.id.startsWith("attribute-choice")) {
        this.showAttributeChoices = false;
      }
    }, 20);
  }

  addItemToTakeOff(items: AddEstimateTakeOffItem[]) {
    //revoked the changes (comment out for bugfix/MEPTW-1796 - the item code should be copied as is).
    //According to the requirement on takeoff panel should have both  WBS minor code and CL item code separated by a Colon.
    //Instead for bugfix/MEPTW-1796, made changes in estimate component to display only CL item code.
    let code = '';
    if (this.selectedEstimateWbsItem && this.selectedEstimateWbsItem.code) {
      code = this.selectedEstimateWbsItem.code.trim() + ':';
    }

    this.takeOffList.push(
      ...items.map(item => {
        let result: AddEstimateTakeOffItem = new AddEstimateTakeOffItem({
          ...item,
          id: Guid.create().toString(),
          code: `${code}${item.code}`.trim()
        });
        result.descriptionLogic.setInitialValue(result.description);
        return result;
      })
    );

    setTimeout(() => {
      if (this.divTakeOffList && this.divTakeOffList.nativeElement) {
        let element = this.divTakeOffList.nativeElement as HTMLElement;
        element.scrollTop = element.scrollHeight;
      }
    }, 0);
  }

  onKeypressPreventDefault(event: KeyboardEvent) {
    event.preventDefault();
    event.stopPropagation();
  }

  onKeyupSelectedItems(event: KeyboardEvent, item: AddEstimateTakeOffItem, index: number) {
    if (event.keyCode === Key.Enter || event.keyCode === Key.Space) {
      if (this.selectedIndexes == undefined || this.selectedIndexes.length === 0) this.onRowSelection(item, event);
      this.addItemToTakeOff(this.selectedIndexes);
    }

    if (event.keyCode === Key.Up || (event.shiftKey && event.keyCode === Key.Tab)) {
      if (index > 0) {
        event.preventDefault();
        let selectedCostLibraryItem = this.selectedCostLibraryItems[index - 1];
        if ((event.shiftKey && event.keyCode != Key.Tab) || event.ctrlKey) {
          this.onRowSelection(this.selectedCostLibraryItems[index - 1], event);
        } else {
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
      if (index < this.selectedCostLibraryItems.length - 1) {
        event.preventDefault();
        if (this.selectedCostLibraryItems && index < this.selectedCostLibraryItems.length) {
          let selectedCostLibraryItem = this.selectedCostLibraryItems[index + 1];

          if (event.shiftKey || event.ctrlKey) {
            this.onRowSelection(this.selectedCostLibraryItems[index + 1], event);
          } else {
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
    event.dataTransfer.dropEffect = 'copy';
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
      let firstIndex = this.selectedCostLibraryItems.indexOf(
        this.previouslySelected != undefined ? this.previouslySelected : this.selectedCostLibraryItems[0]
      );
      let lastIndex = this.selectedCostLibraryItems.indexOf(item);
      this.selectedIndexes = [];
      this.selectedIndexes = this.selectedCostLibraryItems.slice(
        firstIndex > lastIndex ? lastIndex : firstIndex,
        lastIndex > firstIndex ? lastIndex + 1 : firstIndex + 1
      );
    } else if (event.ctrlKey) {
      if (this.selectedIndexes.indexOf(item) === -1) {
        this.selectedIndexes.push(item);
        this.previouslySelected = item;
      } else {
        this.selectedIndexes.remove(item);
        this.selectedIndexes = [...this.selectedIndexes];
      }
    } else {
      this.selectedIndexes = [];
      this.selectedIndexes.push(item);
      this.previouslySelected = item;
    }
  }

  addItemToTakeOffOnDoubleClick(item: AddEstimateTakeOffItem) {
    this.addItemToTakeOff([item]);
  }

  getRemovedTakeOffItem(item: AddEstimateTakeOffItem) {
    if (item) {
      //if you delete the selected row, there is no row selected
      if (item.isRowSelected) this.selectedTakeOffItemIndex = -1;
      this.takeOffList.remove(item);
    }
  }

  onSelectedTakeOffItem(item: AddEstimateTakeOffItem) {
    if (item && this.takeOffList) {
      this.selectedTakeOffItemIndex = this.takeOffList.indexOf(item);
    } else {
      this.selectedTakeOffItemIndex = -1;
    }
  }

  onRemoveAttribute(wbsTypeId: string) {
    this.attributeWbsTypeIds.remove(wbsTypeId);

    this.updateSelectedAttributes();
    this.updateSelectedAttributesCount();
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

  onAddTakeOffItems() {
    if (this.takeOffList && this.takeOffList.length > 0) {
      // Save WBS type ids of selected choices in attributeWbsTypeIds
      let selected = this.attributes.filter(a => a.included);
      if (selected.length) {
        this.attributeWbsTypeIds = [];
        selected.forEach(s => this.attributeWbsTypeIds.push(s.wbsType.id));
      }

      this.takeOffList.forEach(item => {
        if (item.costs) {
          let costObj = {};
          for (let key in item.costs) {
            let cost = item.costs[key];
            if (cost.costCenterId && item.costCenterId) {
              if (cost.costCenterId == item.costCenterId) {
                const ctCode = ItemDto.removeCostCenterFromCostKey(key);
                costObj[ctCode] = cost;
              }
            } else {
              costObj[key] = cost;
            }
          }
          item.costs = costObj;
        }
      });

      // To be updated in estimate's info
      this.okClicked.emit([this.takeOffList, this.attributeWbsTypeIds]);
      this.takeOffList = [];
    }
  }

  onCancelAddItems() {
    this.cancelClicked.emit([null, this.attributeWbsTypeIds]);
  }

  get addButtonDisabled() {
    if (this.takeOffList && this.takeOffList.length > 0) {
      return this.takeOffList.any(t => t.descriptionLogic.hasError);
    }
    return true;
  }

  clearSelection() {
    this.selectedIndexes = [];
    this.previouslySelected = undefined;
    //this.removeFocusOfTakeoff();
  }

  applyUserAppData() {
    if (this.costLibraries && this.costLibraries.length > 0) {
      let selectedCostLibrary: CostLibraryDto;
      let costCenter: CostCenterDto;

      if (this.addEstimateItemUserAppData.selectedCostLibraryId) {
        selectedCostLibrary = this.costLibraries.find(
          cl => cl.id === this.addEstimateItemUserAppData.selectedCostLibraryId
        );
      }

      if (!selectedCostLibrary) {
        selectedCostLibrary = this.costLibraries.find(cl => cl.isDefault);

        if (!selectedCostLibrary) {
          selectedCostLibrary = this.costLibraries[0];
        }
      }

      if (selectedCostLibrary.costCenters && selectedCostLibrary.costCenters.length > 0) {
        if (this.addEstimateItemUserAppData.selectedCostCenterId) {
          costCenter = selectedCostLibrary.costCenters.find(
            cc => cc.id === this.addEstimateItemUserAppData.selectedCostCenterId
          );
        }

        if (!costCenter) {
          costCenter = selectedCostLibrary.costCenters[0];
        }
      }

      this.addEstimateItemUserAppData.selectedCostLibraryId = selectedCostLibrary.id;
      this.addEstimateItemUserAppData.selectedCostCenterId = costCenter ? costCenter.id : undefined;

      this.estimateCostLibraryChanged(this.addEstimateItemUserAppData.selectedCostLibraryIdWithCostCenter, true);
    }
  }

  // commenting this out - while assigning attributes, we want to show the user which takeoff item is selected even when it loses focus
  // removeFocusOfTakeoff(){
  //   this.takeOffList.map(x=> x.isRowSelected = false);
  // }

  // Duplicate
  @ViewChild('duplicateItemModal', { static: false }) duplicateItemModal: BsConfirmModalComponent;

  getDuplicatedTakeOffItem(item: AddEstimateTakeOffItem) {
    this.duplicateItem = item;
    // Reset
    this.numberConfig.logic.clearError();
    this.numberConfig.logic.setInitialValue(this.numberConfig.minimumValue);

    const data = new ConfirmModalData();
    data.width = '460px';

    data.title = this.translation.translate('estimates.takeOffItem.duplicateItemTooltip');
    data.paragraphs = [
      this.translation.translate('estimates.estimate.addEstimateItem.duplicateItemLabel')
    ];
    data.cancelText = this.translation.translate('cancel');
    data.okText = this.translation.translate('duplicate');
    data.confirmText = '';
    data.inputLength = 2;

    this.duplicateItemModal.init(data);
    this.duplicateItemModal.show();
  }

  duplicateItemOk() {
    if (this.duplicateItem) {
      for(let i = 0; i < this.numberConfig.logic.integerValue; i++) {
        let result: AddEstimateTakeOffItem = new AddEstimateTakeOffItem({
          ...this.duplicateItem,
          id: Guid.create().toString()
        });
        result.descriptionLogic.setInitialValue(result.description);
        this.takeOffList.push(result);
      }
    }
    this.duplicateItemCancel();
  }

  duplicateItemCancel() {
    this.duplicateItem = undefined;
  }

  readonly numberConfig = new NumberConfig();
  private duplicateItem: AddEstimateTakeOffItem;
}
