import { Component, ViewChild, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { TranslocoService } from '@ngneat/transloco';
import { BehaviorSubject, combineLatest, forkJoin, Observable, of, Subject } from 'rxjs';
import { map, first, filter, withLatestFrom } from 'rxjs/operators';
import { takeUntil } from 'rxjs/operators';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { CostLibrariesFacade } from '@hcworkspace/ecui/shared/cost-library/data-access';
import {
  MEPEstimateDto,
  EstimatesFacade,
  MEPEstimateCustomPayload,
  CreateMEPEstimateDto,
  EstimateItemService,
  EstimateTotalsService,
} from '@hcworkspace/ecui/shared/estimates/data-access';
import { FieldUtils, TranslationLanguageChanged } from '@hcworkspace/ecui/utils-common';
import { DataType } from '@hcworkspace/ecui/utils-common-model';
import { ProjectDetails, ProjectItemTypes, ProjectService, ProjectDto } from '@hcworkspace/ecui/shared/projects/data-access';
import {
  WbsTypeDto,
  WbsTypeClients,
  WbsTypeService,
  WbsService,  
  WbsLoadSaveService,
  WbsItemDto,
  WbsHierarchy,
} from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';

import { EstDataCloner } from './estimate-data-cloner';
import {
  ImportEstimateComponent,
  ImportEstimateData,
} from '../../components/import-estimate/import-estimate.component';
import {
  DuplicateEstimateComponent,
  DuplicateEstimateData,
} from '../../components/duplicate-estimate/duplicate-estimate.component';
import {
  BsConfirmModalComponent,
  ConfirmModalData,
} from 'libs/ecui/ui-common/src/lib/components/modals/bs-confirm-modal.component/bs-confirm-modal.component';
import { DropdownItem } from 'libs/ecui/ui-common/src/lib/components/bs-dropdown/base-dropdown/base-dropdown';
import { SnackbarService } from 'libs/ecui/ui-common/src/lib/components/snackbar/snackbar.service';
import {
  SnackbarEntryActionType,
  SnackbarEntryMessageType,
} from 'libs/ecui/ui-common/src/lib/components/snackbar/snackbar-entry';
import { FieldPath } from '@hcworkspace/ecui/utils-common';
import { EstimateItemHelper } from '../../components/estimate/helpers/EstimateItemHelper';
import { BreadcrumbItem, BsComponentModalComponent, KeyboardEventKey, MoreKeys, SortingColumnHeadersLogic, TitleBarMode, TitleBarService } from '@hcworkspace/ecui/ui-common';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

class DuplicatingEstimate {
  errorCode: string;

  constructor(public sourceEstimate: MEPEstimateDto, public name: string) {
  }
}

class WbsHierarchiesRequiredOperation {
  moreKey: MoreKeys;
  estimateId: string; 
}

@Component({
  selector: 'twineworkspace-estimates',
  templateUrl: './estimates.component.html',
  styleUrls: ['./estimates.component.css'],
  standalone: false
})
export class EstimatesComponent implements OnInit, OnDestroy {
  @ViewChild('confirmModal', { static: true }) confirmModal: BsConfirmModalComponent;
  @ViewChild('importModal') importModal: BsComponentModalComponent;
  @ViewChild('importPopup') importPopup: ImportEstimateComponent;
  @ViewChild('duplicateModal') duplicateModal: BsComponentModalComponent;
  @ViewChild('duplicatePopup') duplicatePopup: DuplicateEstimateComponent;

  readonly breadcrumbItems: BreadcrumbItem[] = [];
  menuItems: DropdownItem[] = [];
  addMenuItems: DropdownItem[] = [];
  estimates: MEPEstimateDto[] = [];
  projects: ProjectDto[] = [];
  projectId: string;
  projectDetails: ProjectDetails;
  //sortColumn: string = nameof<MEPEstimateDto>('modifiedDate');
  //sortAscending: boolean = false;
  //arrowIcon: string;
  estimatesLoaded = false;
  loadingProjects = false;
  private ngUnSubscribe = new Subject<void>();
  allEstimateWbsTypes: WbsTypeDto[];
  isEstimateRestore = false;

  // These two members of the wbsCache will get loaded on demand if the user does something that needs them (duplicate estimate).
  // do not reference these directly, use getAllHierarchyWbsTypes() and getAllWbses();
  // NOTE: this wbsCache works outside of the WbsLoadSaveService singleton.  It exists sole to improve performance of 
  // cloning estimates.
  // The code for cloonining estimates needs to be rewritten, and include a merge mode
  public wbsCache: {
    allHierarchyWbsTypes: WbsTypeDto[];
    allWbses: WbsItemDto[];
  } = { allHierarchyWbsTypes: undefined, allWbses: undefined };

  focused = false;
  columnHeadersLogic: SortingColumnHeadersLogic<MEPEstimateDto>;

  confirmWhat: string;

  // Estimate duplication
  private userName: string;
  
  duplicatingEstimate: DuplicatingEstimate;
  deletingEstimate = false;

  // create this just before we invoke the duplicate modal
  duplicateData: DuplicateEstimateData;

  // create this just before we invoke the import modal
  importData: ImportEstimateData;

  private translationLanguageChanged: TranslationLanguageChanged;
  private moveEstimate: MEPEstimateDto;
  static readonly moveKey = 'move';

  isNotFound = false;
  notFound: string;
  showAlert = false;
  alertMessage: string;

  copyOfTemplate: "";
  copyCountOfTemplate: "";
  estimateIndex: number;
  showTitleInTitleBar = true;
  public wbsHierarchiesRequiredOperation$ = new BehaviorSubject<{ moreKey: MoreKeys, estimateId: string}>(null);

  constructor(
    authFacade: MepAuthenticateFacade,
    readonly router: Router,
    private readonly route: ActivatedRoute,
    private readonly snackbarService: SnackbarService,
    private titleBarService: TitleBarService,
    private readonly translation: TranslocoService,
    // TODO: Replace facade w/ servce in future
    private readonly estimatesFacade: EstimatesFacade,
    private readonly wbsTypeService: WbsTypeService,
    private readonly wbsService: WbsService,    
    private readonly wbsLoadSave: WbsLoadSaveService,
    private readonly projectService: ProjectService,
    private readonly estimateItemService: EstimateItemService,
    private readonly estimateTotalsService: EstimateTotalsService,
    private costLibraryFacade: CostLibrariesFacade,
  ) {
    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
    this.columnHeadersLogic = new SortingColumnHeadersLogic<MEPEstimateDto>();
    this.columnHeadersLogic.addSort(FieldPath.nameof<MEPEstimateDto>('modifiedDate'), DataType.String, true);

    this.languageChanged();
    this.setupTitleBarItem();

    authFacade.userName$.subscribe((data) => (this.userName = data));

    combineLatest([this.wbsLoadSave.getBareWbsHierarchies(), this.wbsHierarchiesRequiredOperation$]).pipe(takeUntil(this.ngUnSubscribe)).subscribe(([wbsHierarchies, operation ]) => {
      if (operation)
        this.performWbsHierarchiesRequiredOperation(operation, wbsHierarchies)
    });
  }

  performWbsHierarchiesRequiredOperation(operation: WbsHierarchiesRequiredOperation, wbsHierarchies: WbsHierarchy[]) {
    if (operation.moreKey === MoreKeys.Delete) {
      this.deleteEstimate(operation.estimateId, wbsHierarchies);
    }
  }

  setupTitleBarItem() {
    if (this.showTitleInTitleBar) {
      const title = this.translation.translate("estimates.title");
      this.titleBarService.titleBarMode = TitleBarMode.Name;
      this.titleBarService.setTitleBarItem({name: title, id: ""});
    }
  }

  ngOnInit() {
    // this.estimateService.get().subscribe(
    //   data => this.init(data),
    //   error => console.log("Error getting estimates", error)
    // );
    if (this.route) {
      this.isNotFound = this.route.snapshot.queryParamMap.get('isNotFound') === 'true' ? true : false;
    }

    this.route.params.pipe(takeUntil(this.ngUnSubscribe)).subscribe((params) => {
      this.projectId = params['projectId'];
      this.disableMoveItem();

      // Moved projectService.getDetails to getConfigAndProjects below
      // Below seems unused
      /*if (this.projectId) {
        this.title = this.translation.translate('projects.project.breadcrumbTableName');
      }*/
    });

    this.estimatesFacade.loaded$.pipe(takeUntil(this.ngUnSubscribe), filter((loaded) => loaded), withLatestFrom(this.estimatesFacade.allEstimates$)).subscribe(([, estimates]) => {
      if (estimates) {
        const ests: MEPEstimateDto[] = [];
        estimates.forEach(e => {
          const ee = new MEPEstimateDto();
          Object.assign(ee, e);
          ests.push(ee);
        });
        this.init(ests);
      }
    });

    this.estimatesFacade.deletedEstimate$.pipe(takeUntil(this.ngUnSubscribe)).subscribe((id) => {
      if (id) {
        this.deletingEstimate = false;

        const estimate = this.estimates.mustFind((est) => est.id === id);
        estimate.isDeleted = true;
        this.showSnackbar(
          this.translation.translate('estimates.deleteEstimate.success'),
          SnackbarEntryActionType.Undo,
          SnackbarEntryMessageType.Success,
          { action: MoreKeys.Delete, item: estimate }
        );

        if (estimate) {
          this.estimateIndex = this.estimates.indexOf(estimate);
          this.estimates.remove(estimate);
          // this.estimates is being watched by angular, give it a fresh array
          this.estimates = [...this.estimates];
          this.columnHeadersLogic.rows = this.estimates;          
        }
      }

      this.estimatesFacade.clearDeletedEstimate();
    });

    this.estimatesFacade.createdEstimate$.pipe(takeUntil(this.ngUnSubscribe)).subscribe((estimateId) => {
      if (estimateId) {
        if (this.duplicatingEstimate)
          this.duplicateEstimateFromData(estimateId);
      }
    });

    this.estimatesFacade.getUpdated$.pipe(takeUntil(this.ngUnSubscribe)).subscribe((data) => {
      if (data) {
        this.estimateUpdated(data);
      }
    });

    this.costLibraryFacade.loadError$.pipe(takeUntil(this.ngUnSubscribe)).subscribe((error) => {
      if (error) {
        this.loadingProjects = false;
        this.showSnackbar(
          this.translation.translate('errorMessageForServiceFailures.loadingData'),
          SnackbarEntryActionType.None,
          SnackbarEntryMessageType.Error,
          undefined
        );
        if (this.costLibraryFacade.clearCostLibraryError) 
          this.costLibraryFacade.clearCostLibraryError();
      }
    });

    this.estimatesFacade.error$.pipe(takeUntil(this.ngUnSubscribe)).subscribe((error) => {
      if (error) {
        this.loadingProjects = false;
        switch (error.type) {
          case 'load':
            console.log('Error getting estimates', error.message);
            break;
          case 'delete':
            this.deletingEstimate = false;
            console.log('Error occured while deleting estimate', error.message);
            break;
          case 'update':
            console.log('Error occured while restoring estimate', error.message);
            break;
          case 'create':
            if (error.message === 'estimateAlreadyExists') {
              if (this.duplicatingEstimate) 
                this.duplicatingEstimate.errorCode = 'estimateAlreadyExists';
            } else {
              console.log('Error occured while duplicating estimate', error.message);
            }
            break;
        }
      }
    });

    this.getProjects();
    this.estimatesFacade.loadAll();
  }

  // Subscribe to this observable to get the hierarchy wbs types.  The values will be cached after the
  // first time called.  This is only needed when you delete or clone an estimate,
  // so we don't want to have to always do this
  getAllHierarchyWbsTypes(): Observable<WbsTypeDto[]> {
    if (this.wbsCache.allHierarchyWbsTypes) 
      return of(this.wbsCache.allHierarchyWbsTypes);

    const loadAndCopy = map((dtos: WbsTypeDto[]) => {
      this.wbsCache.allHierarchyWbsTypes = dtos.filter((wbsTypeDto) => WbsTypeDto.isHierarchyWbsType(wbsTypeDto));
      return this.wbsCache.allHierarchyWbsTypes;
    });

    return loadAndCopy(this.wbsTypeService.getWbsTypes()).pipe(first());
  }

  // Subscribe to this observable to get the wbs items.  The values will be cached after the
  // first time called.  This is only needed when you clone an estimate,
  // so we don't want to have to always do this
  getAllWbsItems(): Observable<WbsItemDto[]> {
    if (this.wbsCache.allWbses) return of(this.wbsCache.allWbses);

    const loadAndCopy = map((dtos: WbsItemDto[]) => {
      this.wbsCache.allWbses = dtos;
      return this.wbsCache.allWbses;
    });

    return loadAndCopy(this.wbsService.getWbsItems()).pipe(first());
  }

  getProjects() {
    this.loadingProjects = true;
    this.projectService.getConfigAndProjects().subscribe(
      (pair) => {
        if (pair && !pair.item1.isDisabled) {
          this.projects = pair.item2;
          this.disableMoveItem();

          if (this.projectId) {
            this.projectService.getDetails(this.projectId).subscribe((projectDetails) => {
              if (projectDetails) {
                this.projectDetails = projectDetails;
                this.setBreadcrumbs();
              }
              this.loadingProjects = false;
            });
          } else {
            this.projects.forEach((project) => {
              this.estimates
                .filter((est) => est.projectId === project.id)
                .forEach((est) => (est.projectName = project.name));
            });
          }
          this.loadingProjects = false;
        } else {
          this.loadingProjects = false;
        }
      },
      (error) => {
        this.loadingProjects = false;
        this.showSnackbar(
          this.translation.translate('errorMessageForServiceFailures.projectDetatils'),
          SnackbarEntryActionType.None,
          SnackbarEntryMessageType.Error,
          undefined
        );
      }
    );
  }

  languageChanged() {

    this.copyOfTemplate = this.translation.translate("copyOf");
    this.copyCountOfTemplate = this.translation.translate("copyCountOf");

    this.addMenuItems = [];
    let dditem = new DropdownItem(this.translation.translate('estimates.addEstimate.menuItemCreateNew'));
    dditem.action = () => this.router.navigate([`${this.router.url}/create`]);
    this.addMenuItems.push(dditem);
    dditem = new DropdownItem(this.translation.translate('estimates.addEstimate.menuItemImportFrom'));
    dditem.action = () => { this.importData = undefined; this.duplicateData = undefined; this.showImportModal(); };
    this.addMenuItems.push(dditem);

    this.notFound = this.translation.translate('costLibrary.costLibraryNotFound');
    this.alertMessage = this.translation.translate('costLibrary.alertMessage');

    this.menuItems = [];
    let item = new DropdownItem(this.translation.translate('duplicate'));
    item.key = MoreKeys.Duplicate;
    this.menuItems.push(item);

    item = new DropdownItem(this.translation.translate('delete'));
    item.key = MoreKeys.Delete;
    this.menuItems.push(item);

    item = new DropdownItem(this.translation.translate('move'));
    item.key = EstimatesComponent.moveKey;
    this.menuItems.push(item);
    this.disableMoveItem();

    let bc = this.breadcrumbItems.firstOrDefault((bc) => bc.isRouteItem && bc.route == '/projects');
    if (bc) 
      bc.label = this.translation.translate('projects.project.breadcrumbTitle');

    this.setupTitleBarItem()      
  }

  private disableMoveItem() {
    // Disable it if non-project estimates page has no project or project estimates page has fewer than 2
    this.menuItems[2].disabled =
      (!this.projectId && this.projects.length === 0) || (this.projectId && this.projects.length < 2);
  }

  ngOnDestroy() {
    this.translationLanguageChanged.destroy();
    this.estimatesFacade.clearCreatedEstimate();
    this.estimatesFacade.clearUpdatedEstimate();
    this.ngUnSubscribe.next();
    this.ngUnSubscribe.complete();
    this.titleBarService.clear();
  }

  init(estimates: MEPEstimateDto[]) {
    this.estimates = estimates;
    this.estimates.forEach((es) => {
      if (es.modifiedDate == undefined) {
        // New ones have no modifiedDate, so copy createdDate
        es.modifiedDate = es.createdDate;
      }
    });

    //this.arrowIcon = this.fmtSortIcon();
    //this.sortByColumn();

    // TODO: Support My Project in future
    if (this.router.url.includes('projects')) {
      this.estimates = this.estimates.filter((item) => item.projectId === this.projectId);
    }
    this.columnHeadersLogic.rows = this.estimates;
    this.estimatesLoaded = true;
    // Sort them first
    this.columnHeadersLogic.sortRows();
  }

  estimateUpdated(dto: MEPEstimateDto) {
    // Update projectName
    if (dto.projectId) {
      const project = this.projects.firstOrDefault((p) => p.id === dto.projectId);
      if (project) {
        dto.projectName = project.name;
      }
    }

    if (this.isEstimateRestore) {
      this.isEstimateRestore = false;
      this.estimates.findAndRemove((est) => est.id === dto.id);
      this.estimates = [...this.estimates, dto];
      this.estimates.pop();
      this.estimates.splice(this.estimateIndex, 0, dto);
    } else {
      // Then original array
      let index = this.estimates.findIndex((e) => e.id === dto.id);
      this.estimates[index] = dto;
    }
  }

  //   onKeyUpColumnHeader(event: KeyboardEvent, columnName: string) {
  //     if (event.keyCode == Key.Enter || event.keyCode == Key.Space) {
  //       this.sort(columnName);
  //     }
  //   }

  //   showSortIcon(columnName: string): boolean {
  //     return this.estimates.any(est => !est.isDeleted) && this.sortColumn == columnName;
  //   }

  //   sort(columnName: string) {
  //     this.sortColumn = columnName;
  //     this.sortAscending = !this.sortAscending;
  //     this.arrowIcon = this.fmtSortIcon();
  //     this.sortByColumn();
  //   }

  //   private fmtSortIcon(): string {
  //     return 'ticons-' + (this.sortAscending ? 'arrow_upward' : 'arrow_downward');
  //   }

  //   sortByColumn() {
  //     let estimates = [];
  //     switch (this.sortColumn) {
  //       case nameof<MEPEstimateDto>('name'):
  //         if (this.sortAscending) {
  //           estimates = this.estimates.sort((a, b) => {
  //             if (a.name == null || b.name == null) {
  //               return -1;
  //             }
  //             return a.name.localeCompare(b.name);
  //           });
  //         } else {
  //           estimates = this.estimates.sort((a, b) => {
  //             if (a.name == null || b.name == null) {
  //               return -1;
  //             }
  //             return b.name.localeCompare(a.name);
  //           });
  //         }
  //         break;
  //       case nameof<MEPEstimateDto>('estimatorName'):
  //         if (this.sortAscending) {
  //           estimates = this.estimates.sort((a, b) => {
  //             if (a.estimatorName == null || b.estimatorName == null) {
  //               return -1;
  //             }
  //             return a.estimatorName.localeCompare(b.estimatorName);
  //           });
  //         } else {
  //           estimates = this.estimates.sort((a, b) => {
  //             if (a.estimatorName == null || b.estimatorName == null) {
  //               return -1;
  //             }
  //             return b.estimatorName.localeCompare(a.estimatorName);
  //           });
  //         }

  //         break;
  //       case nameof<MEPEstimateDto>('modifiedDate'):
  //         if (this.sortAscending) {
  //           estimates = this.estimates.sort((a, b) => {
  //             if (a.modifiedDate == null || b.modifiedDate == null) {
  //               return -1;
  //             }
  //             return new Date(a.modifiedDate).getTime() - new Date(b.modifiedDate).getTime();
  //           });
  //         } else {
  //           estimates = this.estimates.sort((a, b) => {
  //             if (a.modifiedDate == null || b.modifiedDate == null) {
  //               return -1;
  //             }
  //             return new Date(b.modifiedDate).getTime() - new Date(a.modifiedDate).getTime();
  //           });
  //         }
  //         break;
  //     }

  //     this.estimates = [...estimates];
  //   }

  resortedRows() {
    // force angular creating a new array
    this.estimates = [...this.columnHeadersLogic.rows];
  }

  navToCreate() {
    this.router.navigate([`${this.router.url}/create`]);
  }

  navigateToEstimate(id: string) {
    if (this.router.url.includes('projects')) {
      this.router.navigate([`${id}`], { relativeTo: this.route });
    } else {
      this.estimatesFacade.selectEstimate(id);
      this.router.navigate([`/estimates/${id}`]);
    }
  }

  onKeyUpEstimate(event: KeyboardEvent, id: string) {
    if (event.key === KeyboardEventKey.Enter || event.key === KeyboardEventKey.Space) {
      this.navigateToEstimate(id);
    }
  }

  onKeyPress(event: KeyboardEvent) {
    if (event.key === KeyboardEventKey.Space) {
      event.preventDefault();
      event.stopPropagation();
    }
  }

  moreClicked(id: string, key: string) {
    this.importData = undefined;
    this.duplicateData = undefined;

    switch (key) {
      case MoreKeys.Delete:
        this.showDeleteEstimateConfirmPopup(id);
        break;

      case MoreKeys.Duplicate:
        const est = this.estimates.mustFind((es) => es.id === id);
        const newName = FieldUtils.getCopyOfName(est.name, this.estimates.map(e => e.name), MEPEstimateDto.constraints.name.maxLength, this.copyOfTemplate, this.copyCountOfTemplate);
                
        this.duplicatingEstimate = new DuplicatingEstimate(est, newName);
        this.showDuplicateModal();
        break;

      case EstimatesComponent.moveKey:
        this.moveEstimate = this.estimates.mustFind((e) => e.id === id);
        this.showImportModal(false);
        break;
    }
  }

  confirmOk(event: any) {
    switch (this.confirmWhat) {
      case MoreKeys.Delete:
        this.wbsHierarchiesRequiredOperation$.next({moreKey: MoreKeys.Delete, estimateId: event.id});
        break;
      // case MoreKeys.Duplicate:
      //   this.duplicatingEstimate.name = this.duplicatePopup.data.name;
      //   this.duplicateEstimate(this.duplicatingEstimate.sourceEstimate.projectId);
      //   break;
    }
  }

  confirmCancel() {
    // if (this.confirmWhat === MoreKeys.Duplicate) {
    //   this.duplicatingEstimate = undefined;
    // }
    this.confirmWhat = undefined;
  }

  // Snackbar stuff
  showSnackbar(message: string, actionType: SnackbarEntryActionType, messageType: SnackbarEntryMessageType, data: any) {
    this.snackbarService.show(
      'twineworkspace-estimates',
      messageType,
      message,
      actionType,
      (data) => this.onSnackbarUndo(data),
      data
    );
  }

  private showDeleteEstimateConfirmPopup(id: string) {
    this.confirmWhat = MoreKeys.Delete;

    const data = new ConfirmModalData();
    data.modalClass = 'modal-lg';
    data.width = '520px';

    data.title = this.translation.translate('estimates.deleteEstimate.title');
    data.paragraphs = [
      this.translation.translate('estimates.deleteEstimate.para1', {
        estimateName: this.estimates.mustFind((es) => es.id === id).name,
      }),
    ];

    const keywordToType = this.translation.translate("estimates.deleteEstimate.keywordToType");
    data.inputLabel = this.translation.translate("estimates.deleteEstimate.label", { keywordToType: keywordToType });
    data.okText = this.translation.translate('delete');
    data.confirmText = keywordToType;
    data.cancelText = this.translation.translate('cancel');

    data.validatorBlur = (logic): boolean => {
      logic.value = logic.value.trim();
      return true;
    };

    data.eventArgs = { id };

    this.confirmModal.init(data);
    this.confirmModal.show();
  }

  deleteEstimate(estimateId: string, allWbsHierarchies: WbsHierarchy[]) {
    const allEstimateWbsHierachies = allWbsHierarchies.filter((wbsHierarchy) => wbsHierarchy.wbsTypeClient === WbsTypeClients.estimate && wbsHierarchy.clientId === estimateId)
    const estimate = this.estimates.mustFind((est) => est.id === estimateId);

    // for undo-delete on the snackbar
    this.allEstimateWbsTypes = [];
    allEstimateWbsHierachies.forEach((wh) => {
      this.allEstimateWbsTypes.push(wh.wbsHierarchyTypeDto);
      wh.wbsTypes.forEach((wt) => this.allEstimateWbsTypes.push(wt.wbsTypeDto));
    });

    this.deletingEstimate = true;
    this.estimatesFacade.deleteEstimate(estimate.id);
    this.wbsLoadSave.deleteIntersectsByEstimate(estimateId).subscribe( {
      next: () => {
        // wait for the intersects to be deleted before we delete the wbsHierarchies
        allEstimateWbsHierachies.forEach((wh) => {
          this.wbsLoadSave.deleteWbsHierarchy(wh.id);
        });
      },
      error: (error) => {
        console.log('Error deleting intersects for estimate', error);
      }
    });
  }

  onSnackbarUndo(data: any) {
    this.isEstimateRestore = true;
    const estimate = data.item;
    estimate.isDeleted = false;
    this.estimatesFacade.updateEstimate(estimate);

    const patch = new JsonPatch();
    patch.replace('isDeleted', false);
    // Do this first
    this.allEstimateWbsTypes.forEach((wbsType) => {
      if (wbsType) {
        if (wbsType.clientId === data.id) {
          this.wbsTypeService.update(wbsType.id, patch).subscribe((result) => {});
        }
      }
    });
    // then restore estimate's intersects
    this.wbsService.restoreIntersectsByEstimate(estimate.id).subscribe(
      () => {
        /* TODO: Use restored if needed */
      },
      (error) => console.log('Error restoring intersects for estimate', error)
    );
  }

  setBreadcrumbs() {
    this.breadcrumbItems.clear();
    this.breadcrumbItems.push(
      BreadcrumbItem.createRouteItem(this.translation.translate('projects.project.breadcrumbTitle'), '/projects')
    );
    this.breadcrumbItems.push(
      BreadcrumbItem.createRouteItem(this.projectDetails.project.name, '/projects/' + this.projectId)
    );

    // Get the project's estimates folder (in case of different name)
    const folder = this.projectDetails.items.firstOrDefault((x) => x.itemType === ProjectItemTypes.Estimates);
    if (folder) this.breadcrumbItems.push(BreadcrumbItem.createLabelItem(folder.name));
  }

  private duplicateEstimate(projectId: string) {
    let payload: MEPEstimateCustomPayload;

    if (this.duplicatingEstimate.sourceEstimate.customPayload) {
      // Call it just to fix wrong data
      // TODO: Delete when all has right data
      payload = MEPEstimateCustomPayload.fromString(this.duplicatingEstimate.sourceEstimate.customPayload);
    }

    const createDto = new CreateMEPEstimateDto(this.userName, this.duplicatingEstimate.name, projectId);
    if (payload) {
      createDto.customPayload = payload.toString();
    }
    // If really needed, use duplicate API
    this.estimatesFacade.createEstimate(createDto);
  }

  duplicateEstimateFromData(newId: string) {
    let includeItems = true;
    let includeTotalsPageItems = true;
    let clearQuantities = false;
    let includeWbses = true;
    
    if (this.importData && this.importData.isImport) {
      includeItems = this.importData.includeItems;
      includeTotalsPageItems = this.importData.includeTotalsPageItems;
      clearQuantities = this.importData.clearQuantities;
      includeWbses = this.importData.includeWbses;
    } else if (this.duplicateData) {
      includeItems = this.duplicateData.includeItems;
      includeTotalsPageItems = this.duplicateData.includeTotalsPageItems;
      clearQuantities = this.duplicateData.clearQuantities;
      includeWbses = this.duplicateData.includeWbses;
    }

    this.importData = undefined;
    this.duplicateData = undefined;

    EstimateItemHelper.endAssembly = this.translation.translate('estimates.estimate.endAssembly');
    let newEst = this.estimates.firstOrDefault((me) => me.id === newId);
    if ( ! newEst) {
      newEst = new MEPEstimateDto();
      newEst.id = newId;
      newEst.name = this.duplicatingEstimate.name;
      newEst.createdDate = new Date();
      newEst.modifiedDate = newEst.createdDate;
      newEst.estimatorName = this.userName;
      newEst.customPayload = this.duplicatingEstimate.sourceEstimate.customPayload;
      const project = this.projects.firstOrDefault((projectDto) => projectDto.id === this.duplicatingEstimate.sourceEstimate.projectId);
      if (project) {
        newEst.projectName = project.name;
      }
      this.estimates = [ newEst, ...this.estimates];
    }

    forkJoin([this.getAllHierarchyWbsTypes(), this.getAllWbsItems()]).subscribe(
      ([allHierarchyWbsTypes, allWbsItems]) => {
        const cloner = new EstDataCloner(
          this.duplicatingEstimate.sourceEstimate,
          newEst,
          allHierarchyWbsTypes,
          allWbsItems,
          this.wbsTypeService,
          this.wbsService,
          this.estimateItemService,
          this.estimateTotalsService,
          (dirty) => {
            if (dirty) {
              this.estimatesFacade.updateEstimate(newEst);
            }
            // Reset to stop spinner
            this.duplicatingEstimate = undefined;
            // Sort rows to show new one
            this.columnHeadersLogic.sortRows();
          }
        );

        cloner.includeItems = includeItems;
        cloner.includeTotalsPageItems = includeTotalsPageItems;
        cloner.clearQuantities = clearQuantities;
        cloner.includeWbses = includeWbses;
        cloner.duplicate();
      }
    );
  }

  get importModalStyle(): { [key: string]: string } {
    const panelHeight = this.importData ? this.importData.panelHeight : 0;
    return {
      width: '400px',
      left: 'calc(50% - 200px)',
      height: panelHeight + 'px',
      top: `calc(50% - ${panelHeight / 2}px)`,
    };
  }

  showImportModal(isImport: boolean = true) {
    this.importData = new ImportEstimateData();
    this.importData.init(this.projectId);
    this.importData.isImport = isImport;
    if (this.importPopup) {
      this.importPopup.init(
        this.importData,
        this.projects.filter((pr) => pr.id !== (this.projectId ? this.projectId : this.moveEstimate.projectId)),
        this.estimates
      );
      this.importModal.show();
    }
  }

  closeImportModal(save: boolean) {
    if (save) {
      if (this.projectId && this.importData.sourceEstimate) {
        this.duplicatingEstimate = new DuplicatingEstimate(this.importData.sourceEstimate, this.importData.name);
        this.duplicateEstimate(this.projectId);
      } else {
        this.moveEstimate.projectId = this.importData.sourceProjectId;
        this.estimateUpdated(this.moveEstimate) ;
        this.estimatesFacade.updateEstimate(this.moveEstimate);
      }
    } else {
      if (!this.projectId) {
        this.moveEstimate = undefined;
      }
      
      this.duplicatingEstimate = undefined;      
    }

    this.importModal.hide();
  }

  get duplicateModalStyle(): { [key: string]: string } {
    const panelHeight = this.duplicateData ? this.duplicateData.panelHeight : 0;
    return {
      width: '400px',
      left: 'calc(50% - 200px)',
      height: panelHeight + 'px',
      top: `calc(50% - ${panelHeight / 2}px)`,
    };
  }

  showDuplicateModal() {
    this.duplicateData = new DuplicateEstimateData();    
    this.duplicateData.init(this.duplicatingEstimate.sourceEstimate);
    if (this.duplicatePopup && this.duplicatePopup.init) {
      this.duplicatePopup.init(this.duplicateData, this.estimates);
      this.duplicateModal.show();
    }
  }

  closeDuplicateModal(save: boolean) {
    if (save) {
      this.duplicatingEstimate = new DuplicatingEstimate(this.duplicateData.sourceEstimate, this.duplicateData.name);
      this.duplicateEstimate(this.projectId);
    } else {
      this.duplicatingEstimate = undefined;      
    }

    this.duplicateModal.hide();
  }

  closeAlert() {
    this.isNotFound = false;
    return this.router.navigate(['/estimates']);
  }
}
