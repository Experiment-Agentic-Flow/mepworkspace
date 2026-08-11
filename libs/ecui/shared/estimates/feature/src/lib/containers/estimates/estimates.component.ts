import {
  Component,
  signal,
  ViewChild,
  OnInit,
  OnDestroy,
  AfterViewChecked,
  ChangeDetectionStrategy,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';
import { cloneDeep } from 'lodash';
import { BehaviorSubject, forkJoin, Observable, of, Subject, take } from 'rxjs';
import { filter, withLatestFrom, combineLatestWith, catchError } from 'rxjs/operators';
import { takeUntil } from 'rxjs/operators';
import { ErrorMessageUtils, FocusHelper, JsonPatch } from '@hcworkspace/ecui/utils-common';
import { CostLibrariesFacade } from '@hcworkspace/ecui/shared/cost-library/data-access';
import {
  MEPEstimateDto,
  EstimatesFacade,
  CreateMEPEstimateDto,
  EstimateItemService,
  EstimateTotalsService,
  EstimateService,
} from '@hcworkspace/ecui/shared/estimates/data-access';
import { FieldUtils, TranslationLanguageChanged } from '@hcworkspace/ecui/utils-common';
import { DataType } from '@hcworkspace/ecui/utils-common-model';
import {
  ProjectDetails,
  ProjectItemTypes,
  ProjectService,
  ProjectDto,
  ProjectConfigAndProjects,
} from '@hcworkspace/ecui/shared/projects/data-access';
import {
  WbsTypeDto,
  WbsTypeClients,
  WbsTypeService,
  WbsService,
  WbsLoadSaveService,
  WbsItemDto,
  WbsHierarchy,
} from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { EstimateRow } from './estimate-row';
import { EstDataCloner } from './estimate-data-cloner';
import { ImportEstimateComponent } from '../../components/import-estimate/import-estimate.component';
import { ImportEstimateData } from '../../components/import-estimate/import-estimate-data';
import { DuplicateEstimateComponent } from '../../components/duplicate-estimate/duplicate-estimate.component';
import { DuplicateEstimateData } from '../../components/duplicate-estimate/duplicate-estimate-data';
import { FieldPath } from '@hcworkspace/ecui/utils-common';
import {
  SnackbarService,
  DropdownItem,
  BreadcrumbItem,
  BsComponentModalComponent,
  BsConfirmModalComponent,
  SnackbarEntryActionType,
  SnackbarEntryMessageType,
  ConfirmModalData,
  KeyboardEventKey,
  MoreKeys,
  SortingColumnHeadersLogic,
  TitleBarMode,
  TitleBarService,
  UserAppSettingManager,
  BaseModalData,
  BsSimpleModalComponent,
} from '@hcworkspace/ecui/ui-common';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import {
  UserAppSettingsEstimates,
  UserAppSettingsEstimatesList,
  UserAppSettingsSearch,
  UserDataModelValue,
} from '@hcworkspace/ecui/ui-common-model';
import { HttpErrorResponse } from '@angular/common/http';
import { EstimateChangeNotifier } from '../../services/estimate-change-notifier.service';
import { TypeId } from '../../data/TypeId';
import { EstimateItemDto } from '@hcworkspace/ecui/shared/estimates/model';
import { TotalsPageItemDto } from '../../data/totalspageitemdto';

class DuplicatingEstimate {
  errorCode: string;
  newEstimateId: string;
  constructor(
    public sourceEstimate: MEPEstimateDto,
    public name: string
  ) {}
}

class WbsHierarchiesRequiredOperation {
  commandKey: string;
  estimateId: string;
}

class ProjectsRequiredOperation {
  commandKey: string;
  estimateId: string;
}

@Component({
  selector: 'twineworkspace-estimates',
  templateUrl: './estimates.component.html',
  styleUrls: ['./estimates.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EstimatesComponent implements OnInit, OnDestroy, AfterViewChecked {
  @ViewChild('confirmDeleteModal', { static: true }) confirmDeleteModal: BsConfirmModalComponent;
  @ViewChild('confirmFailedDuplicateModal', { static: true }) confirmFailedDuplicateModal: BsConfirmModalComponent;
  @ViewChild('importModal') importModal: BsComponentModalComponent;
  @ViewChild('nowhereToMoveToModal') nowhereToMoveToModal: BsSimpleModalComponent;
  @ViewChild('importPopup') importPopup: ImportEstimateComponent;
  @ViewChild('duplicateModal') duplicateModal: BsComponentModalComponent;
  @ViewChild('duplicatePopup') duplicatePopup: DuplicateEstimateComponent;

  breadcrumbItems: BreadcrumbItem[] = [];
  menuItems: DropdownItem[] = [];
  addMenuItems: DropdownItem[] = [];
  estimates: EstimateRow[] = [];
  displayedEstimates: EstimateRow[] = [];
  projects: ProjectDto[] = [];
  projectId: string;
  loadingProjectNameProgressText = '';
  notInvitedToProjectText = '';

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

  columnHeadersLogic: SortingColumnHeadersLogic<EstimateRow>;

  // Estimate duplication
  private userName: string;
  readonly duplicatingHasFailed = signal(false);
  duplicatingEstimate: DuplicatingEstimate;
  deletingEstimate = false;
  navigatingToEstimate = false;
  navigatingToCreate = false;
  movingEstimateToProject = false;

  // create this just before we invoke the duplicate modal
  duplicateData: DuplicateEstimateData;
  private duplicateFailedPopupData: ConfirmModalData;

  // create this just before we invoke the import modal
  importData: ImportEstimateData;

  private translationLanguageChanged: TranslationLanguageChanged;
  private moveEstimate: EstimateRow;
  static readonly moveKey = 'move';
  static readonly createKey = 'create';
  static readonly updateUIKey = 'updateUI';

  isNotFound = false;
  notFound: string;
  showAlert = false;
  alertMessage: string;

  copyOfTemplate: '';
  copyCountOfTemplate: '';
  estimateDeletedIndex: number;
  estimateDeletedIndexDisplayed: number;
  showTitleInTitleBar = true;
  public wbsHierarchiesRequiredOperation$ = new BehaviorSubject<WbsHierarchiesRequiredOperation>(null);
  public projectsRequiredOperation$ = new Subject<ProjectsRequiredOperation>();
  searchSettings: UserAppSettingsSearch = { matchCase: false, matchWholeWord: false, recentTexts: [] };
  focusHelper = new FocusHelper();
  isProjectsPage = false; // does the route contain 'projects/'?
  isProjectUIUpdated = false; // have the parts or the UI that rely on the projects list been updated yet?

  constructor(
    authFacade: MepAuthenticateFacade,
    readonly router: Router,
    private readonly route: ActivatedRoute,
    private readonly snackbarService: SnackbarService,
    private titleBarService: TitleBarService,
    private readonly translation: TranslocoService,
    private readonly estimatesFacade: EstimatesFacade,
    // TODO: rewrite cloner to use WbsLoadSaveService instead of wbsTypeService and wbsService
    private readonly wbsTypeService: WbsTypeService,
    private readonly wbsService: WbsService,
    private readonly wbsLoadSave: WbsLoadSaveService,
    private readonly projectService: ProjectService,
    private readonly estimateService: EstimateService,
    private readonly estimateItemService: EstimateItemService,
    private readonly estimateTotalsService: EstimateTotalsService,
    private costLibraryFacade: CostLibrariesFacade,
    private userAppSettingManager: UserAppSettingManager
  ) {
    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
    this.columnHeadersLogic = new SortingColumnHeadersLogic<EstimateRow>();
    this.columnHeadersLogic.addSort(FieldPath.nameof<EstimateRow>('modifiedDate'), DataType.String, true);

    this.isProjectsPage = router.url.includes('projects/');

    this.languageChanged();
    this.setupTitleBarItem();

    this.initializeSearch();

    authFacade.userName$.subscribe((data) => (this.userName = data));

    this.wbsLoadSave
      .getWbsHierarchies()
      .pipe(combineLatestWith(this.wbsHierarchiesRequiredOperation$), takeUntil(this.ngUnSubscribe))
      .subscribe(([wbsHierarchies, operation]) => {
        if (operation) {
          this.performWbsHierarchiesRequiredOperation(operation, wbsHierarchies);
        }
      });
  }

  // Improve readability
  get viewingProjectSpecificEstimates(): boolean {
    return !!this.projectId;
  }

  performWbsHierarchiesRequiredOperation(operation: WbsHierarchiesRequiredOperation, wbsHierarchies: WbsHierarchy[]) {
    if (operation.commandKey === MoreKeys.Delete) {
      this.deleteEstimateOperation(operation.estimateId, wbsHierarchies);
    } else if (operation.commandKey === MoreKeys.Edit) {
      this.navigateToEstimateOperation(operation.estimateId);
    } else if (operation.commandKey === EstimatesComponent.createKey) {
      this.navigateToCreateOperation();
    }
  }

  performProjectsRequiredOperation(operation: ProjectsRequiredOperation, configAndProjects: ProjectConfigAndProjects) {
    this.projects = configAndProjects?.item2 ?? [];
    const isDisabled = configAndProjects?.item1?.isDisabled ?? false;

    if (!this.isProjectUIUpdated) {
      this.updateProjectUIOperation(isDisabled);
    }

    if (operation.commandKey === EstimatesComponent.moveKey) {
      this.moveEstimateOperation(operation.estimateId, isDisabled);
    }
  }

  // Once we know that we have loaded the projects, we can make some adjustments to the UI
  updateProjectUIOperation(projectsDisabled: boolean) {
    if (this.viewingProjectSpecificEstimates) {
      if (!projectsDisabled) {
        this.projectService.getDetails(this.projectId).subscribe({
          next: (projectDetails) => {
            if (projectDetails) {
              this.setProjectBreadcrumbs(projectDetails);
            } else {
              this.showSnackbar(
                this.translation.translate('errorMessageForServiceFailures.projectDetatils'),
                SnackbarEntryMessageType.Error
              );
            }
          },
          error: (error: HttpErrorResponse) => {
            this.showSnackbar(
              this.translation.translate('errorMessageForServiceFailures.projectDetatils'),
              SnackbarEntryMessageType.Error
            );
          },
        });
      }
    } else {
      // assign the projectName field for those estimates that have a projectId
      this.projects.forEach((project) => {
        this.estimates
          .filter((est) => est.projectId === project.id)
          .forEach((est) => {
            est.projectName = project.name;
          });
      });
    }

    // mark all estimates as having loaded their project name, if any
    this.estimates.forEach((est) => {
      if (est.projectId) {
        if (est.loadingProjectName) {
          est.loadingProjectName = false;
          if (!est.projectName) {
            est.notInvitedToProject = true;
          }
        }
      }
    });

    this.isProjectUIUpdated = true;
  }

  moveEstimateOperation(estimateId: string, projectsDisabled: boolean) {
    const estimateToMove = this.estimates.mustFind((e) => e.id === estimateId);
    this.movingEstimateToProject = false;
    if (projectsDisabled || !this.canMoveEstimate(estimateToMove)) {
      this.showNowhereToMoveToModal();
    } else {
      this.moveEstimate = estimateToMove;
      this.showImportModal(false);
    }
  }

  setupTitleBarItem() {
    if (this.showTitleInTitleBar) {
      const title = this.translation.translate('estimates.title');
      this.titleBarService.titleBarMode = TitleBarMode.Name;
      this.titleBarService.setTitleBarItem({ name: title, id: '' });
    }
  }

  ngAfterViewChecked() {
    this.focusHelper.setFocusOnPendingId();
  }

  ngOnInit() {
    if (this.route) {
      this.isNotFound = this.route.snapshot.queryParamMap.get('isNotFound') === 'true' ? true : false;
    }

    this.route.params.pipe(takeUntil(this.ngUnSubscribe)).subscribe((params) => {
      this.projectId = params['projectId'];

      if (this.projectId) {
        this.setProjectBreadcrumbs();
      }

      this.projectsRequiredOperation$
        .pipe(combineLatestWith(this.projectService.getConfigAndProjects()), takeUntil(this.ngUnSubscribe))
        .subscribe({
          next: ([operation, configAndProjects]) => {
            this.performProjectsRequiredOperation(operation, configAndProjects);
          },
          error: (error: HttpErrorResponse) => {
            this.showSnackbar(
              this.translation.translate('errorMessageForServiceFailures.projects'),
              SnackbarEntryMessageType.Error
            );
          },
        });

      // queue up an update to the UI for when the projects have loaded
      this.projectsRequiredOperation$.next({ commandKey: EstimatesComponent.updateUIKey, estimateId: '' });
    });

    this.wbsLoadSave.wbsHierarchiesLoadFailed$.pipe(takeUntil(this.ngUnSubscribe)).subscribe((error) => {
      if (error) {
        if (this.duplicatingEstimate) {
          this.showClonerError(error, TypeId.WbsHierarchy, true);
          this.processDuplicationFailure();
          this.wbsLoadSave.clearLoadHierarchiesFailed();
        }
      }
    });

    this.wbsLoadSave.wbsItemIntersectsLoadFailed$.pipe(takeUntil(this.ngUnSubscribe)).subscribe((error) => {
      if (error) {
        if (this.duplicatingEstimate) {
          this.showClonerError(error, TypeId.WbsEstimateIntersect, true);
          this.processDuplicationFailure();
          this.wbsLoadSave.clearLoadIntersectsFailed();
        }
      }
    });

    this.estimatesFacade.loaded$
      .pipe(
        takeUntil(this.ngUnSubscribe),
        filter((loaded) => loaded),
        withLatestFrom(this.estimatesFacade.allEstimates$)
      )
      .subscribe(([, estimates]) => {
        if (estimates) {
          const estimateRows: EstimateRow[] = [];
          estimates.forEach((estimate) => {
            const estimateRow = new EstimateRow();
            Object.assign(estimateRow, estimate);

            if (estimateRow.projectId) {
              estimateRow.loadingProjectName = true;
            }

            estimateRows.push(estimateRow);
          });
          this.init(estimateRows);
        }
      });

    this.estimatesFacade.deletedEstimate$.pipe(takeUntil(this.ngUnSubscribe)).subscribe((id) => {
      if (id) {
        this.deletingEstimate = false;

        const estimate = this.estimates.mustFind((est) => est.id === id);
        estimate.isDeleted = true;
        this.showSnackbar(
          this.translation.translate('estimates.deleteEstimate.success'),
          SnackbarEntryMessageType.Success,
          SnackbarEntryActionType.Undo,
          { action: MoreKeys.Delete, item: estimate }
        );

        if (estimate) {
          this.estimateDeletedIndex = this.estimates.indexOf(estimate);
          this.estimates.remove(estimate);
          this.estimateDeletedIndexDisplayed = this.displayedEstimates.indexOf(estimate);
          this.displayedEstimates.remove(estimate);

          // this.estimates is being watched by angular, give it a fresh array
          this.estimates = [...this.estimates];
          this.displayedEstimates = [...this.displayedEstimates];
          this.columnHeadersLogic.rows = this.displayedEstimates;
        }
      }

      this.estimatesFacade.clearDeletedEstimate();
    });

    this.estimatesFacade.createdEstimate$.pipe(takeUntil(this.ngUnSubscribe)).subscribe((estimateId) => {
      if (estimateId) {
        if (this.duplicatingEstimate) {
          this.duplicatingEstimate.newEstimateId = estimateId;
          this.duplicateEstimateFromData(estimateId);
        }
      }
    });

    this.estimatesFacade.getUpdated$.pipe(takeUntil(this.ngUnSubscribe)).subscribe((data) => {
      if (data) {
        const estimateRow = new EstimateRow();
        Object.assign(estimateRow, data);
        this.estimateUpdated(estimateRow);
      }
    });

    this.costLibraryFacade.loadError$.pipe(takeUntil(this.ngUnSubscribe)).subscribe((error) => {
      if (error) {
        this.loadingProjects = false;
        this.showSnackbar(
          this.translation.translate('errorMessageForServiceFailures.loadingData'),
          SnackbarEntryMessageType.Error
        );
        if (this.costLibraryFacade.clearCostLibraryError) {
          this.costLibraryFacade.clearCostLibraryError();
        }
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
              if (this.duplicatingEstimate) {
                this.duplicatingEstimate.errorCode = 'estimateAlreadyExists';
              }
            } else {
              console.log('Error occured while duplicating estimate', error.message);
            }
            break;
        }
      }
    });

    this.estimatesFacade.loadAll();
  }

  languageChanged() {
    this.loadingProjectNameProgressText = this.translation.translate('projects.project.loadingProjectName');
    this.notInvitedToProjectText = this.translation.translate('projects.project.notInvitedToProject');
    this.copyOfTemplate = this.translation.translate('copyOf');
    this.copyCountOfTemplate = this.translation.translate('copyCountOf');

    this.addMenuItems = [];
    let dditem = new DropdownItem(this.translation.translate('estimates.addEstimate.menuItemCreateNew'));
    dditem.action = () => this.navigateToCreate();
    this.addMenuItems.push(dditem);
    dditem = new DropdownItem(this.translation.translate('estimates.addEstimate.menuItemImportFrom'));
    dditem.action = () => {
      this.importData = undefined;
      this.duplicateData = undefined;
      this.showImportModal();
    };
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

    let bc = this.breadcrumbItems.find((bc) => bc.isRouteItem && bc.route == '/projects');
    if (bc) {
      bc.label = this.translation.translate('projects.project.breadcrumbTitle');
    }

    this.setupTitleBarItem();
  }

  getEstimateDisplayProjectName(estimateRow: EstimateRow) {
    if (estimateRow.loadingProjectName) {
      return this.loadingProjectNameProgressText;
    }

    return estimateRow.notInvitedToProject ? this.notInvitedToProjectText : estimateRow.projectName;
  }

  canMoveEstimate(estimateRow: EstimateRow): boolean {
    if (this.viewingProjectSpecificEstimates) {
      // Can only move from one project to another.
      // Someday we should allow moving out of a project but not into another project, then this test will need to change
      return this.projects.length > 1;
    }

    // We on the regular Estimates list page

    // If no Projects, nowhere to move to
    if (this.projects.length === 0) {
      return false;
    }

    // If this estimate is in a project already, and there is only one project, there is nowhere to move.
    // Someday we should allow moving out of a project but not into another project, then this test will need to change
    if (estimateRow.projectId && this.projects.length === 1) {
      return false;
    }

    return true;
  }

  ngOnDestroy() {
    this.translationLanguageChanged.destroy();
    this.estimatesFacade.clearCreatedEstimate();
    this.estimatesFacade.clearUpdatedEstimate();
    this.ngUnSubscribe.next();
    this.ngUnSubscribe.complete();
    this.titleBarService.clear();
  }

  init(estimates: EstimateRow[]) {
    this.estimates = estimates;
    this.displayedEstimates = [...estimates];
    this.estimates.forEach((es) => {
      if (es.modifiedDate == undefined) {
        // New ones have no modifiedDate, so copy createdDate
        es.modifiedDate = es.createdDate;
      }
    });

    // TODO: Support My Project in future
    if (this.router.url.includes('projects')) {
      this.estimates = this.estimates.filter((item) => item.projectId === this.projectId);
      this.displayedEstimates = [...this.estimates];
    }

    this.columnHeadersLogic.rows = this.displayedEstimates;
    this.estimatesLoaded = true;
    // Sort them first
    this.columnHeadersLogic.sortRows();
  }

  estimateUpdated(dto: EstimateRow) {
    // Update projectName
    if (dto.projectId) {
      const project = this.projects.find((p) => p.id === dto.projectId);
      if (project) {
        dto.projectName = project.name;
      }
    }

    if (this.isEstimateRestore) {
      this.isEstimateRestore = false;
      this.estimates.findAndRemove((est) => est.id === dto.id);
      this.estimates = [...this.estimates, dto];
      this.estimates.pop();
      this.estimates.splice(this.estimateDeletedIndex, 0, dto);

      this.displayedEstimates.findAndRemove((est) => est.id === dto.id);
      this.displayedEstimates = [...this.displayedEstimates, dto];
      this.displayedEstimates.pop();
      this.displayedEstimates.splice(this.estimateDeletedIndex, 0, dto);
    } else {
      // Then original array
      let index = this.estimates.findIndex((e) => e.id === dto.id);
      this.estimates[index] = dto;
      this.estimates = [...this.estimates];

      index = this.displayedEstimates.findIndex((e) => e.id === dto.id);
      if (index >= 0) {
        this.displayedEstimates[index] = dto;
        this.displayedEstimates = [...this.displayedEstimates];
      }
    }
  }

  resortedRows() {
    // force angular creating a new array
    this.displayedEstimates = [...this.columnHeadersLogic.rows];
  }

  navigateToCreate() {
    this.navigatingToCreate = true;
    this.wbsHierarchiesRequiredOperation$.next({ commandKey: EstimatesComponent.createKey, estimateId: '' });
  }

  navigateToCreateOperation() {
    this.navigatingToCreate = false;
    this.router.navigate([`${this.router.url}/create`]);
  }

  navigateToEstimate(id: string) {
    this.navigatingToEstimate = true;
    this.wbsHierarchiesRequiredOperation$.next({ commandKey: MoreKeys.Edit, estimateId: id });
  }

  navigateToEstimateOperation(id: string) {
    this.navigatingToEstimate = false;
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
        const newName = FieldUtils.getCopyOfName(
          est.name,
          this.estimates.map((e) => e.name),
          MEPEstimateDto.constraints.name.maxLength,
          this.copyOfTemplate,
          this.copyCountOfTemplate
        );

        this.duplicatingEstimate = new DuplicatingEstimate(est, newName);
        this.duplicatingHasFailed.set(false);
        this.showDuplicateModal();
        break;

      case EstimatesComponent.moveKey:
        this.movingEstimateToProject = true;
        this.projectsRequiredOperation$.next({ commandKey: EstimatesComponent.moveKey, estimateId: id });
        break;
    }
  }

  confirmDelete(event: any) {
    this.deletingEstimate = true;
    this.wbsHierarchiesRequiredOperation$.next({ commandKey: MoreKeys.Delete, estimateId: event.id });
  }

  // Snackbar stuff
  showSnackbar(
    message: string,
    messageType = SnackbarEntryMessageType.Success,
    actionType = SnackbarEntryActionType.None,
    data?: any
  ) {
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
    const data = new ConfirmModalData();
    data.modalClass = 'modal-lg';
    data.width = '520px';

    data.title = this.translation.translate('estimates.deleteEstimate.title');
    data.paragraphs = [
      this.translation.translate('estimates.deleteEstimate.para1', {
        estimateName: this.estimates.mustFind((es) => es.id === id).name,
      }),
    ];

    const keywordToType = this.translation.translate('estimates.deleteEstimate.keywordToType');
    data.inputLabel = this.translation.translate('estimates.deleteEstimate.label', { keywordToType: keywordToType });
    data.okText = this.translation.translate('delete');
    data.confirmText = keywordToType;
    data.cancelText = this.translation.translate('cancel');

    data.validatorBlur = (logic): boolean => {
      logic.value = logic.value.trim();
      return true;
    };

    data.eventArgs = { id };

    this.confirmDeleteModal.init(data);
    this.confirmDeleteModal.show();
  }

  deleteEstimate(id: string) {
    this.deletingEstimate = true;
    this.wbsHierarchiesRequiredOperation$.next({ commandKey: MoreKeys.Delete, estimateId: id });
  }

  deleteEstimateOperation(estimateId: string, allWbsHierarchies: WbsHierarchy[]) {
    const allEstimateWbsHierachies = allWbsHierarchies.filter(
      (wbsHierarchy) => wbsHierarchy.wbsTypeClient === WbsTypeClients.estimate && wbsHierarchy.clientId === estimateId
    );
    const estimate = this.estimates.mustFind((est) => est.id === estimateId);

    // for undo-delete on the snackbar
    this.allEstimateWbsTypes = [];
    allEstimateWbsHierachies.forEach((wh) => {
      this.allEstimateWbsTypes.push(wh.wbsHierarchyTypeDto);
      wh.wbsTypes.forEach((wt) => this.allEstimateWbsTypes.push(wt.wbsTypeDto));
    });

    this.estimatesFacade.deleteEstimate(estimate.id);
    this.wbsLoadSave.deleteIntersectsByEstimate(estimateId).subscribe({
      next: () => {
        // wait for the intersects to be deleted before we delete the wbsHierarchies
        allEstimateWbsHierachies.forEach((wh) => {
          this.wbsLoadSave.deleteWbsHierarchy(wh.id);
        });
      },
      error: (error) => {
        console.log('Error deleting intersects for estimate', error);
      },
    });
  }

  onSnackbarUndo(data: any) {
    this.isEstimateRestore = true;
    const estimate = data.item;
    estimate.isDeleted = false;
    this.estimatesFacade.updateEstimate(cloneDeep(estimate));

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

  setProjectBreadcrumbs(projectDetails?: ProjectDetails) {
    this.breadcrumbItems = [];

    if (projectDetails) {
      this.breadcrumbItems.push(
        BreadcrumbItem.createRouteItem(this.translation.translate('projects.project.breadcrumbTitle'), '/projects')
      );

      this.breadcrumbItems.push(
        BreadcrumbItem.createRouteItem(projectDetails.project.name, '/projects/' + this.projectId)
      );

      // Get the project's estimates folder (in case of different name)
      const folder = projectDetails.items.find((x) => x.itemType === ProjectItemTypes.Estimates);
      if (folder) {
        this.breadcrumbItems.push(BreadcrumbItem.createLabelItem(folder.name));
      }
    } else {
      // we don't have project info yet, so the breadcrumbs indicate this
      this.breadcrumbItems.push(
        BreadcrumbItem.createRouteItem(this.translation.translate('projects.project.breadcrumbTitle'), '/projects')
      );

      this.breadcrumbItems.push(
        BreadcrumbItem.createItalicLabelItem(this.translation.translate('projects.project.loadingProjectName'))
      );
    }
  }

  private duplicateEstimate(projectId: string) {
    const createDto = new CreateMEPEstimateDto(this.userName, this.duplicatingEstimate.name, projectId);
    createDto.customPayload = this.duplicatingEstimate.sourceEstimate.customPayload;

    // If really needed, use duplicate API
    this.estimatesFacade.createEstimate(createDto);
  }

  private errorLoadingEstimateItems(error: HttpErrorResponse): Observable<EstimateItemDto[]> {
    this.showClonerError(error, TypeId.EstimateItem, true);
    this.processDuplicationFailure();
    return of([]);
  }

  private errorLoadingTotalsPageItems(error: HttpErrorResponse): Observable<TotalsPageItemDto[]> {
    this.showClonerError(error, TypeId.TotalsPageItem, true);
    this.processDuplicationFailure();
    return of([]);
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

    let newEst = new EstimateRow();
    newEst.id = newId;
    newEst.name = this.duplicatingEstimate.name;
    newEst.createdDate = new Date();
    newEst.modifiedDate = newEst.createdDate;
    newEst.estimatorName = this.userName;
    newEst.customPayload = this.duplicatingEstimate.sourceEstimate.customPayload;
    const project = this.projects.find(
      (projectDto) => projectDto.id === this.duplicatingEstimate.sourceEstimate.projectId
    );
    if (project) {
      newEst.projectName = project.name;
    }

    const sourceId = this.duplicatingEstimate.sourceEstimate.id;
    forkJoin({
      wbsHierarchies: this.wbsLoadSave.getWbsHierarchies(),
      wbsIntersectDtos: this.wbsLoadSave.getAllWbsEstimateIntersects(sourceId),
      estimateItemDtos: (includeItems
        ? this.estimateItemService.getByEstimateId(sourceId)
        : of([] as EstimateItemDto[])
      ).pipe(catchError((e) => this.errorLoadingEstimateItems(e))),
      totalsPageItemDtos: (includeTotalsPageItems
        ? this.estimateTotalsService.getEstimateTotalsByEstimateId(sourceId)
        : of([] as TotalsPageItemDto[])
      ).pipe(catchError((e) => this.errorLoadingTotalsPageItems(e))),
    }).subscribe(({ wbsHierarchies, wbsIntersectDtos, estimateItemDtos, totalsPageItemDtos }) => {
      if (this.duplicatingHasFailed()) {
        // if we failed already, don't even start the cloner, just clean up the UI
        this.duplicatingEstimate = undefined;
      } else {
        const cloner = new EstDataCloner(
          this.duplicatingEstimate.sourceEstimate,
          newEst,
          wbsHierarchies,
          wbsIntersectDtos,
          estimateItemDtos,
          totalsPageItemDtos,
          this.estimateService,
          this.estimateItemService,
          this.estimateTotalsService,
          this.wbsLoadSave,
          (error: HttpErrorResponse, typeId: TypeId) => {
            this.showClonerError(error, typeId);
            this.processDuplicationFailure();
          },
          (success: boolean, updateMepEst: boolean) => {
            if (updateMepEst) {
              this.estimatesFacade.updateEstimate(cloneDeep(newEst));
            }

            // Reset to stop spinner
            this.duplicatingEstimate = undefined;

            if (success) {
              this.estimates = [newEst, ...this.estimates];
              this.columnHeadersLogic.rows = [...this.estimates];

              // Sort rows to show new one
              this.columnHeadersLogic.sortRows();
              this.displayedEstimates = [...this.columnHeadersLogic.rows];
            }
          }
        );

        cloner.includeItems = includeItems;
        cloner.includeTotalsPageItems = includeTotalsPageItems;
        cloner.clearQuantities = clearQuantities;
        cloner.includeWbses = includeWbses;
        cloner.duplicate();
      }
    });
  }

  private showClonerError(error: HttpErrorResponse, typeId: TypeId, isLoading = false) {
    const keys: { [typeId: string]: string } = {
      [TypeId.EstimateItem]: 'estimateItems',
      [TypeId.TotalsPageItem]: 'totalsPageItems',
      [TypeId.WbsHierarchy]: 'wbsHierarchies',
      [TypeId.WbsItem]: 'wbsItems',
      [TypeId.WbsEstimateIntersect]: 'wbsEstimateIntersects',
    };
    const statusMsg = ErrorMessageUtils.getStatusTextFromHttpErrorResponse(this.translation, error);
    let keyType = 'typeName.' + keys[typeId as string];
    let keyMessage = 'errorMessageForServiceFailures.' + (isLoading ? 'loadingItems' : 'creatingItems');
    let message = this.translation.translate(keyMessage) + ': ' + this.translation.translate(keyType);
    if (statusMsg) {
      message += '  (' + statusMsg + ')';
    }

    if (this.duplicateFailedPopupData) {
      this.duplicateFailedPopupData.paragraphs = [...this.duplicateFailedPopupData.paragraphs, message];
    } else {
      this.showDuplicateFailedPopup(message);
    }
  }

  private processDuplicationFailure() {
    // might get call multiple times if multiple service calls fail, but only need to do this once
    if (!this.duplicatingHasFailed()) {
      this.duplicatingHasFailed.set(true);
      // delete the partially created estimate
      if (this.duplicatingEstimate.newEstimateId)
        this.estimatesFacade.deleteEstimate(this.duplicatingEstimate.newEstimateId);
    }
  }

  private showDuplicateFailedPopup(typeMessage: string) {
    if (!this.duplicateFailedPopupData) {
      this.duplicateFailedPopupData = new ConfirmModalData();
    }

    this.duplicateFailedPopupData.modalClass = 'modal-lg';
    this.duplicateFailedPopupData.width = '520px';

    this.duplicateFailedPopupData.title = this.translation.translate('estimates.duplicateEstimateFailed.title');
    this.duplicateFailedPopupData.paragraphs = [
      this.translation.translate('estimates.duplicateEstimateFailed.message'),
      typeMessage,
    ];
    this.duplicateFailedPopupData.okText = this.translation.translate('ok');

    this.confirmFailedDuplicateModal.init(this.duplicateFailedPopupData);
    this.confirmFailedDuplicateModal.show();
  }

  confirmDuplicateFailed(event: any) {
    this.duplicateFailedPopupData = undefined;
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
      if (this.viewingProjectSpecificEstimates && this.importData.sourceEstimate) {
        this.duplicatingEstimate = new DuplicatingEstimate(this.importData.sourceEstimate, this.importData.name);
        this.duplicateEstimate(this.projectId);
      } else {
        this.moveEstimate.projectId = this.importData.sourceProjectId;
        this.estimateUpdated(this.moveEstimate);
        this.estimatesFacade.updateEstimate(cloneDeep(this.moveEstimate));
      }
    } else {
      if (!this.viewingProjectSpecificEstimates) {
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

  showNowhereToMoveToModal() {
    if (this.nowhereToMoveToModal) {
      const data = new BaseModalData();
      data.modalClass = 'modal-lg';
      data.width = '560px';

      data.title = this.translation.translate('estimates.cannotMoveEstimate.title');
      data.paragraphs = [this.translation.translate('estimates.cannotMoveEstimate.noProjects')];
      data.okText = this.translation.translate('ok');

      this.nowhereToMoveToModal.init(data);
      this.nowhereToMoveToModal.show();
    }
  }

  onSearchClear() {
    this.displayedEstimates = [...this.estimates];
    this.columnHeadersLogic.rows = this.displayedEstimates;
  }

  onSearchGo(event: { searchText: string; matchCase: boolean; matchWholeWord: boolean }) {
    let searchText = event.searchText;

    if (!event.matchCase) {
      searchText = FieldUtils.toLocaleLowerCase(searchText);
    }

    this.displayedEstimates = this.estimates.filter((estimate) =>
      FieldUtils.findTextIn(estimate.name, searchText, event.matchCase, event.matchWholeWord)
    );
    this.columnHeadersLogic.rows = this.displayedEstimates;
  }

  saveUserAppDataForSearch() {
    this.userAppSettingManager.setSettingByKeys(
      this.searchSettings,
      FieldPath.nameof<UserDataModelValue>('estimates'),
      FieldPath.nameof<UserAppSettingsEstimates>('estimatesList'),
      FieldPath.nameof<UserAppSettingsEstimatesList>('search')
    );
  }

  loadUserAppDataForSearch() {
    this.userAppSettingManager
      .getSettingByKeys(
        FieldPath.nameof<UserDataModelValue>('estimates'),
        FieldPath.nameof<UserAppSettingsEstimates>('estimatesList'),
        FieldPath.nameof<UserAppSettingsEstimatesList>('search')
      )
      .pipe(take(1))
      .subscribe((search: UserAppSettingsSearch) => {
        if (search) {
          this.searchSettings.showSearch = search.showSearch ?? false;
          this.searchSettings.matchCase = search.matchCase ?? false;
          this.searchSettings.matchWholeWord = search.matchWholeWord ?? false;
          this.searchSettings.recentTexts = search.recentTexts ?? [];
        }
      });
  }

  onSearchSettingsChanged(event: { property: string; value: string | string[] | boolean }) {
    if (event?.property) {
      this.searchSettings[event.property] = event.value;
      this.saveUserAppDataForSearch();
    }
  }

  initializeSearch() {
    this.searchSettings = { showSearch: false, matchCase: false, matchWholeWord: false, recentTexts: [] };
    this.loadUserAppDataForSearch();
    if (this.searchSettings.showSearch) {
      this.focusHelper.requestFocusOnId('search-combobox' + 'TextInput');
    }
  }
}
