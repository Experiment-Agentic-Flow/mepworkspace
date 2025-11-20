import { Component, OnInit, ViewChild, OnDestroy, ElementRef } from '@angular/core';
import { CosttypesFacade, CosttypeService } from '@hcworkspace/ecui/shared/cost-types/data-access';
import { Subject, Subscription } from 'rxjs';
import { takeUntil, filter } from 'rxjs/operators';
import { CostType as CostTypeVM, CostTypeDto } from '@hcworkspace/ecui/shared/cost-types/model';
import { TranslocoService, TranslocoDirective, TranslocoPipe } from '@jsverse/transloco';
import { CdkDragDrop, moveItemInArray, CdkDropList, CdkDrag } from '@angular/cdk/drag-drop';
import {
  SidePanelComponent,
  BsSimpleModalComponent,
  SnackbarService,
  SnackbarEntryMessageType,
  SnackbarEntryActionType,
  BreadcrumbItem,
  TitleBarService,
  TitleBarMode,
  EmptyStateData,
  DropdownItem,
  BreadcrumbComponent,
  BsDropdownComponent,
  ComboTitleComponent,
  EmptyStateComponent,
  SpinnerComponent,
} from '@hcworkspace/ecui/ui-common';
import { FieldUtils, JsonPatch, NonDeletedPipe } from '@hcworkspace/ecui/utils-common';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { CostTypeTemplates } from '@hcworkspace/ecui/shared/cost-types/model';
import { CostTypeRowComponent } from '../../components/cost-type-row/cost-type-row.component';
import { EditingCostTypeRow } from '../../components/cost-type-row/editing-cost-type-row';
import { CostCategory } from '@hcworkspace/ecui/shared/cost-types/model';
import { TranslationLanguageChanged } from "@hcworkspace/ecui/utils-common";
import { cloneDeep } from 'lodash';
import { NgIf, NgFor } from '@angular/common';

class CostTypeQueueElement {
  row: EditingCostTypeRow;
  order: number;
  constructor(row: EditingCostTypeRow, order: number) {
    this.row = row;
    this.order = order;
  }
}

@Component({
  selector: 'twineworkspace-costtypetable',
  templateUrl: './cost-type.component.html',
  styleUrls: ['./cost-type.component.scss'],
  imports: [TranslocoDirective, NgIf, ComboTitleComponent, BreadcrumbComponent, BsDropdownComponent, CdkDropList, NgFor, CdkDrag, CostTypeRowComponent, EmptyStateComponent, SpinnerComponent, NonDeletedPipe, TranslocoPipe]
})
export class CostTypeTableComponent implements OnInit, OnDestroy {
  private translationLanguageChanged: TranslationLanguageChanged;
  readonly breadcrumbItems: BreadcrumbItem[] = [];
  allCostTypes: EditingCostTypeRow[] = [];
  private unsubscribe = new Subject<void>();
  recentModifiedDate: Date;
  getElementText = this.translation.translate;
  costTypes$ = null;
  costTypesLoaded = false;
  costTypesLoadError = false;
  dateModified: Date;
  isSidePanel = false;
  showSettingsPanel = false;
  showSpace = false;
  costTypeIndex: number;
  showTitleInTitleBar = true;
  costCategoryMenuItems: DropdownItem[] = [];
  duplicatedCostTypeId: string;
  loadDataOnlyForTheFirstTime: Subscription;
  isLeftMenuExpand = false;
  emptyStateData: EmptyStateData = new EmptyStateData(); 

  @ViewChild('costTypeSettingsPanel') costTypeSettingsPanel: SidePanelComponent;
  @ViewChild('costTypeCantDeleteModal') costTypeCantDeleteModal: BsSimpleModalComponent;

  disableRowsExceptEditRow(costType: CostTypeVM) {
    return this.allCostTypes.some((ct) => ct.costType.id !== costType.id);
  }

  constructor(
    public costTypeService: CosttypeService,
    public costtypefacade: CosttypesFacade,
    public titleBarService: TitleBarService,
    private readonly _snackbarService: SnackbarService,
    private navigationFacade: NavigationFacade,
    private translation: TranslocoService
  ) {
    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
    this.dateModified = new Date();
    this.recentModifiedDate = new Date();
    this.setupTitleBarItem();
  }

  setupTitleBarItem() {
    if (this.showTitleInTitleBar) {
      const title = this.translation.translate("costTypes.title");
      this.titleBarService.titleBarMode = TitleBarMode.Name;
      this.titleBarService.setTitleBarItem({name: title, id: ""});
    }
  }

  ngOnInit() {
    this.costtypefacade.loadError$.pipe(takeUntil(this.unsubscribe)).subscribe((error) => {
      if (error) {
        this.costTypesLoadError = true;
        //this.showSnackbar(this.translation.translate('costTypes.loadFailed'), SnackbarEntryMessageType.Error);
        this.initializeEmptyState(error);
        this.costtypefacade.clearCostTypeLoadError();
      }
    });
    
    this.loadDataOnlyForTheFirstTime = this.costtypefacade.allCosttypes$.subscribe((allCostTypes) => {
      this.setUpCostTypes([...allCostTypes]);
      this.allCostTypes.sort((a, b) => {
        return a.costType?.order - b.costType?.order;
      });
      this.allCostTypes = [...this.allCostTypes];
      if (allCostTypes && allCostTypes.length > 0) {
        this.loadDataOnlyForTheFirstTime.unsubscribe();
      }
    });

    this.costtypefacade.getCreated$.pipe(takeUntil(this.unsubscribe)).subscribe((created) => {
      if (created) {
        const draftRecord = this.allCostTypes.find((x) => x.isNewCostType);
        if (draftRecord) {
          this.allCostTypes.remove(draftRecord);
          const createdRecord = this.setUpCostTypeItem(created);
          this.allCostTypes = [...this.allCostTypes, createdRecord];
        }
      }
    });

    this.costtypefacade.getUpdated$.pipe(takeUntil(this.unsubscribe)).subscribe((updated) => {
      if (updated) {
        const existingData = this.allCostTypes.findIndex((x) => x.costType.id === updated.id);
        if (existingData >= 0) {
          const updatedRecord = this.setUpCostTypeItem(updated);
          this.allCostTypes[existingData] = updatedRecord;
          this.allCostTypes = [...this.allCostTypes];
        }
      }
    });

    this.costtypefacade.createdId$.pipe(takeUntil(this.unsubscribe)).subscribe((createdId) => {
      if (createdId) {
        const costType = this.allCostTypes.find((costType) => costType.costType.id === createdId);
        const localizationMessage = this.translation.translate('costTypes.addSuccess');
        if (costType) {
          this.showSnackbar(localizationMessage, SnackbarEntryMessageType.Success, SnackbarEntryActionType.None);
        }
      }
      this.costtypefacade.clearCreatedCostType();
    });
    /* MEPTW-4230: Use consistent logic of "Copy of" and do it on client side
    this.costtypefacade.getDuplicatedCostType$.pipe(takeUntil(this.unsubscribe)).subscribe((result) => {
      if (result) {
        this.duplicatedCostTypeId = result.id;
        const duplicatedRecord = this.setUpCostTypeItem(result);
        this.allCostTypes = [...this.allCostTypes, duplicatedRecord];
        const costType = this.allCostTypes.find((ct) => ct.costType.id === this.duplicatedCostTypeId);
        if (costType) {
          const localizationMessage = this.translation.translate('costTypes.duplicateSuccess');
          this.showSnackbar(localizationMessage, SnackbarEntryMessageType.Success, SnackbarEntryActionType.None);
          setTimeout(() => {
            if (costType.nameInput && costType.nameInput.input) {
              const element = costType.nameInput.input.nativeElement;
              if (element) {
                element.focus();
              }
            }
          }, 0);
        }
        this.costtypefacade.clearDuplicatedCostType();
      }
    });*/

    this.costtypefacade.deletedCostType$.pipe(takeUntil(this.unsubscribe)).subscribe((id: string) => {
      if (id) {
        const costType = this.allCostTypes.find((costType) => costType.costType.id === id);
        if (costType) {
          costType.pendingDelete = false;
          if (costType.isMoreClicked) {
            const localizationMessage = this.translation.translate('costTypes.deleteSuccess');
            this.showSnackbar(
              localizationMessage,
              SnackbarEntryMessageType.Success,
              SnackbarEntryActionType.Undo,
              costType,
              this.onUndoDelete.bind(this)
            );
          }
          this.costTypeIndex = this.allCostTypes.indexOf(costType);
          this.allCostTypes.remove(costType);
          this.allCostTypes = [...this.allCostTypes];
        }
        this.costtypefacade.clearDeletedCostType();
      }
    });

    this.costtypefacade.restoredCostType$.pipe(takeUntil(this.unsubscribe)).subscribe((restored) => {
      if (restored) {
        const restoredRecord = this.setUpCostTypeItem(restored);
        this.allCostTypes.findAndRemove((ct) => ct.costType.id === restored.id);
        this.allCostTypes = [...this.allCostTypes, restoredRecord];
        if (this.costTypeIndex !== undefined) {
          this.allCostTypes.pop();
          this.allCostTypes.splice(this.costTypeIndex, 0, restoredRecord);
        }
        const costType = this.allCostTypes.find((costType) => costType.costType.id === restored.id);
        if (costType && !costType.costType.isDeleted) {
          costType.pendingRestore = false;
          costType.applyVMChanges(true);
        }
        this.costtypefacade.clearRestoredCostType();
      }
    });

    this.costtypefacade.loaded$.pipe(takeUntil(this.unsubscribe)).subscribe((loaded: boolean) => {
      if (loaded != undefined) {
        this.costTypesLoaded = true;
        this.initializeEmptyState();
      }
    });

    this.navigationFacade.isSidebarExpanded$.subscribe((isMenuExpand) => {
      this.isLeftMenuExpand = isMenuExpand;
    });

    this.costtypefacade.loadAllCostTypes();
    this.setBreadcrumbs();

    // this.translation.langChanges$.pipe(takeUntil(this.unsubscribe)).subscribe(() => {
    //   this.setBreadcrumbs();
    // });

    // this.translation.events$
    //   .pipe(filter((e) => e.type === 'translationLoadSuccess'))
    //   .pipe(takeUntil(this.unsubscribe))
    //   .subscribe(() => {
    //     this.setBreadcrumbs();
    //   });
  }

  onDuplicate(id: string) {
    const dto = this.allCostTypes.find((ct) => ct.costType.id === id).costType.toDto();
    const clone = cloneDeep(dto);
    clone.id = undefined;
    clone.order = 0;
    clone.name = FieldUtils.getCopyOfName(dto.name, this.allCostTypes.filter(ct => !ct.costType.isDeleted).map(ct => ct.costType.name), 
      CostTypeDto.constraints.name.maxLength, this.translation.translate("copyOf"), this.translation.translate("copyCountOf"));

    this.costTypeService.add(clone).subscribe(
      result => {
        const row = this.setUpCostTypeItem(result);
        this.allCostTypes = [...this.allCostTypes, row];
        
        this.showSnackbar(this.translation.translate('costTypes.duplicateSuccess'), SnackbarEntryMessageType.Success, SnackbarEntryActionType.None);
        setTimeout(() => {
          if (row.nameInput && row.nameInput.input) {
            const element = row.nameInput.input.nativeElement;
            if (element) {
              element.focus();
            }
          }
        }, 0);
      }
    );
  }

  languageChanged() {
    this.setBreadcrumbs();
    this.setupTitleBarItem();
    this.loadMenuForAddButton();
    this.initializeEmptyState();
  }

  initializeEmptyState(error?: {error: string, status: number}) {
      this.emptyStateData = new EmptyStateData();
      if (this.costTypesLoadError) {
          this.emptyStateData.title = this.translation.translate("costTypes.emptyStateLoadErrorTitle");
          const errorText = error ? (error.error ? error.error : (error.status ? error.status.toString() : "")) : "";
          this.emptyStateData.innerHtml = this.translation.translate("costTypes.emptyStateLoadErrorText", { errorText: errorText });
          this.emptyStateData.icon = "sad-faces.svg";
      } else if (this.costTypesLoaded) {
          this.emptyStateData.title = this.translation.translate("costTypes.emptyStateNoRowsTitle");
          this.emptyStateData.innerHtml = this.translation.translate("costTypes.emptyStateNoRowsText");
      } else {
          this.emptyStateData.title = this.translation.translate("costTypes.emptyStateLoadingTitle");
          this.emptyStateData.innerHtml = this.translation.translate("costTypes.emptyStateLoadingText");
          this.emptyStateData.icon = EmptyStateData.noIcon;
      }
    }

  ngOnDestroy(): void {
    this.costtypefacade.clearCostType();
    this.unsubscribe.next();
    this.unsubscribe.complete();
    this._snackbarService.clearEntry();
    this.titleBarService.clear();
    this.translationLanguageChanged.destroy();
  }

  get hasCostTypeError(): boolean {
    return this.allCostTypes.some(
      (costType) =>
        costType.pendingRestore ||
        (!costType.costType.isDeleted &&
          (costType.isNewCostType || costType.costTypeHasError || costType.pendingDelete))
    );
  }
 
  loadMenuForAddButton() {
    const costCatAndTranslocoKeys: {costCategory: CostCategory, translocokey: string }[] = [
      { costCategory: CostCategory.Labor, translocokey: "labor"},
      { costCategory: CostCategory.Material, translocokey: "material"},
      { costCategory: CostCategory.Equipment, translocokey: "equipment"},
      { costCategory: CostCategory.Subcontractor, translocokey: "subcontractor"},
      { costCategory: CostCategory.Other, translocokey: "other"},
    ];

    this.costCategoryMenuItems.clear();
    costCatAndTranslocoKeys.forEach(costCatAndTranslocoKey => {
      const name = this.translation.translate("costTypes.costCategoryTemplate." + costCatAndTranslocoKey.translocokey);
      const item = new DropdownItem(name, costCatAndTranslocoKey.costCategory);
      this.costCategoryMenuItems.push(item);
    });
  }

  get addButtonIsDisabled(): boolean {
    return this.allCostTypes.some((ct) => ! ct.costType.id);
  }

  // a FIFO queue for processing changes to cost type orders
  private costTypeQueue: CostTypeQueueElement[] = [];

  processCostTypeQueue() {
    if (this.costTypeQueue.length) {
      const qelem = this.costTypeQueue.splice(0, 1)[0];
      this.saveCostTypeOrder(qelem.row, qelem.order);
    }
  }

  saveCostTypeOrder(row: EditingCostTypeRow, order: number) {
    const costTypeDto = row.toCostTypeVM().toDto();

    const patch = new JsonPatch();
    patch.replace('order', order);

    if (this.costTypeService) {
      this.costTypeService.update(costTypeDto.id, patch).subscribe(
        (data) => {
          if (data) {
            // apply changes
            const costType = data as CostTypeDto;
            console.log('Cost Type order changed:', costType.name, row.costType.order, costType.order);
            row.costType.order = costType.order;

            // do another one
            this.processCostTypeQueue();

            //refresh
            // this.allCostTypes.sort((a, b) => {return a.costType.order - b.costType.order;});
            // this.allCostTypes = [...this.allCostTypes];
          }
        },
        (error) => {
          if (error) {
            const localizationMessage = this.translation.translate('costTypes.reorderError');
            this.showSnackbar(localizationMessage, SnackbarEntryMessageType.Error, SnackbarEntryActionType.None);
            return;
          }
        }
      );
    }
  }

  dropRow(event: CdkDragDrop<any[]>) {
    if (event.currentIndex != event.previousIndex) {
      let nonDeleted = this.allCostTypes.filter((row) => !row.costType.isDeleted);
      nonDeleted.sort((a, b) => {
        return a.costType.order - b.costType.order;
      });
      moveItemInArray(nonDeleted, event.previousIndex, event.currentIndex);

      // Just renumber all of them.
      let order = 1;
      for (let ix = 0; ix < nonDeleted.length; ++ix) {
        const row = nonDeleted[ix];
        if (row.costType.order != order) {
          // Save the change
          if (this.saveCostTypeOrder) {
            // this.saveCostTypeOrder(row, order);
            this.costTypeQueue.push(new CostTypeQueueElement(row, order));
          }
          row.costType.order = order;
        }

        ++order;
      }

      this.processCostTypeQueue();

      // optimistic refresh
      this.allCostTypes.sort((a, b) => {
        return a.costType.order - b.costType.order;
      });
      this.allCostTypes = [...this.allCostTypes];
    }
  }

  addCostType(key: CostCategory) {
    if (!this.hasCostTypeError) {
      const costType = new CostTypeVM();
      costType.name = '';
      costType.costCategory = key;
      const costTypeTemplates = CostTypeTemplates.getTemplates();
      const selectedTemplate = costTypeTemplates.find(x => x.costCategory === costType.costCategory);
      if (selectedTemplate)
        costType.iconName = selectedTemplate.iconName;

      const costTypeRow = EditingCostTypeRow.fromCostTypeVM(costType);
      this.allCostTypes = [...this.allCostTypes, costTypeRow];

      setTimeout(() => {
        if (costTypeRow.nameInput && costTypeRow.nameInput && costTypeRow.nameInput.input.nativeElement) {
          costTypeRow.nameInput.input.nativeElement.focus();
        }

        const divCostTypeRow = costTypeRow.divCostTypeRow;
        if (divCostTypeRow) {
          divCostTypeRow.scrollIntoView();
        }
      }, 0);
    }
  }

  setBreadcrumbs() {
    this.breadcrumbItems.clear();
    this.breadcrumbItems.push(
      BreadcrumbItem.createRouteItem(this.translation.translate('costTypes.breadcrumbTitle'), '/libraries/system-tables')
    );
    this.breadcrumbItems.push(
      BreadcrumbItem.createLabelItem(this.translation.translate('costTypes.breadcrumbTableName'))
    );
  }

  setUpCostTypes(costTypes: CostTypeDto[]) {
    if (costTypes && costTypes.length > 0) {
      // fix old cost types for crews and equipment
      costTypes.forEach((ct) => {
        if (ct.costCategory == CostCategory.Labor && ! ct.displayNameCode) 
          ct.displayNameCode = "Crew";
        if (ct.costCategory == CostCategory.Labor && ! ct.displayNameLabEqDatabaseName)
          ct.displayNameLabEqDatabaseName = "Database Name";
        if (ct.costCategory == CostCategory.Labor && ! ct.displayNameLabEqRateTableName)
          ct.displayNameLabEqRateTableName = "Rate Table Name";
        if (ct.costCategory == CostCategory.Labor && ! ct.displayNameLabEqRateTableColumnName)
          ct.displayNameLabEqRateTableColumnName = "Rate Table Column Name";
        if (ct.costCategory == CostCategory.Equipment && ! ct.displayNameCode) 
          ct.displayNameCode = "Equipment Code";
      });

      if (this.allCostTypes != undefined && this.allCostTypes.length > 0) {
        const deletedCostTypes: EditingCostTypeRow[] = [];
        this.allCostTypes
          .filter((ec) => !ec.isNewCostType)
          .forEach((ec) => {
            const costType = costTypes.find((ct) => ct.id === ec.costType.id);
            if (costType) {
              ec.costType.loadFromDto(costType);
              if (!ec.costTypeHasError) {
                ec.applyVMChanges();
              }
              costTypes.remove(costType);
            } else {
              deletedCostTypes.push(ec);
            }
          });

        if (costTypes.length > 0) {
          costTypes.forEach((u) => {
            const costType = this.allCostTypes.find(
              (ec) => ec.name === u.name && ec.isNewCostType && ec.costType?.isDeleted !== true
            );
            if (costType) {
              costType.isCreateSave = false;
              costType.costType?.loadFromDto(u);
              if (!costType.costTypeHasError) {
                costType.applyVMChanges();
              }
            } else {
              const costTypeVM = new CostTypeVM();
              costTypeVM.loadFromDto(u);
              this.allCostTypes.push(EditingCostTypeRow.fromCostTypeVM(costTypeVM));
            }
          });
        }

        if (deletedCostTypes.length > 0) {
          deletedCostTypes.forEach((costType) => {
            this.allCostTypes.remove(costType);
          });
        }
      } else {
        this.allCostTypes = costTypes.map((result) => {
          const costTypeVM = new CostTypeVM();
          costTypeVM.loadFromDto(result);
          return EditingCostTypeRow.fromCostTypeVM(costTypeVM);
        });
      }
    } else {
      this.allCostTypes = [];
    }
  }

  setUpCostTypeItem(costType: CostTypeDto): EditingCostTypeRow {
    if (costType) {
      const costTypeVM = new CostTypeVM();
      costTypeVM.loadFromDto(costType);
      return EditingCostTypeRow.fromCostTypeVM(costTypeVM);
    } else {
      return null;
    }
  }

  onUndoDelete(data: EditingCostTypeRow) {
    if (data) {
      this.costtypefacade.restoreCostType(data.costType.id);
    }
  }

  // Snackbar stuff
  showSnackbar(
    message: string,
    messageType = SnackbarEntryMessageType.Success,
    actionType = SnackbarEntryActionType.None,
    data?: any,
    action?: any
  ) {
    if (data && actionType !== SnackbarEntryActionType.None) {
      this._snackbarService.show('cost-types', messageType, message, actionType, (data) => action(data), data);
    } else {
      this._snackbarService.show('cost-types', messageType, message, actionType);
    }
  }

  onNewRowDelete(costType: EditingCostTypeRow) {
    this.allCostTypes.remove(costType);
    this.allCostTypes = [...this.allCostTypes];
  }

  showSpaceOnNewRowError(event: boolean) {
    this.showSpace = event;
    if (this.showSpace) {
      setTimeout(() => {
        const divCostTypeRow = this.allCostTypes[this.allCostTypes.length - 1].divCostTypeRow;
        if (divCostTypeRow && Object.keys(divCostTypeRow).length > 0) {
          divCostTypeRow.scrollIntoView();
        }
      });
    }
  }

  cdkDragStarted(event: any) {
    const preview = new ElementRef<HTMLElement>(document.querySelector('.cdk-drag.cdk-drag-preview'));
    if (this.isLeftMenuExpand) {
      preview?.nativeElement?.classList?.add('side-panel-open');
    } else {
      preview?.nativeElement?.classList?.add('side-panel-collapse');
    }
  }

  // get snackBarIsOpen(): boolean {
  //   return (
  //     this._snackbarService.entry !== undefined &&
  //     this._snackbarService.entry.actionType === SnackbarEntryActionType.Undo
  //   );
  // }
}
