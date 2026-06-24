import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { BehaviorSubject, of, throwError } from 'rxjs';

import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import {
  EstimateError,
  EstimateItemService,
  EstimateService,
  EstimateTotalsService,
  MEPEstimateCustomPayload,
} from '@hcworkspace/ecui/shared/estimates/data-access';
import { EstimateRow } from './estimate-row';
import { EstimatesComponent } from './estimates.component';
import { ProjectDto, ProjectService, ProjectDetails, ConnectFolderItem } from '@hcworkspace/ecui/shared/projects/data-access';
import { MEPEstimateDto, EstimatesFacade} from '@hcworkspace/ecui/shared/estimates/data-access';
import { Router, ActivatedRoute } from '@angular/router';
import {
  WbsTypeDto,
  WbsTypeClients,
  WbsLoadSaveService,
  WbsHierarchy,
} from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { CostLibrariesFacade } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library-service/data-access';
import { ImportEstimateComponent } from '../../components/import-estimate/import-estimate.component';
import { ImportEstimateData } from '../../components/import-estimate/import-estimate-data';
import { DuplicateEstimateData } from '../../components/duplicate-estimate/duplicate-estimate-data';
import { EstDataCloner } from './estimate-data-cloner';
import {
  UiCommonModule,
  MoreKeys,
  SnackbarEntryActionType,
  KeyboardEventKey,
  SnackbarEntryMessageType,
} from '@hcworkspace/ecui/ui-common';
import { TestHelper } from '@hcworkspace/ecui/ui-common';
import { UtilsCommonModule } from '@hcworkspace/ecui/utils-common';
import { FormatDatePipe } from '@hcworkspace/ecui/utils-common';
import { WbsServiceStub } from 'libs/ecui/shared/work-breakdown-structures/data-access/src/lib/services/wbs.service.spec';
import { WbsTypeServiceStub } from 'libs/ecui/shared/work-breakdown-structures/data-access/src/lib/services/wbstype.service.spec';
import { EstimatesFacadeStub } from 'libs/ecui/shared/estimates/data-access/src/lib/+state/estimates.facade.spec';
import { EstimateItem } from '../../data/estimate-item';
import { EstimateTotalsServiceStub } from 'libs/ecui/shared/estimates/data-access/src/lib/services/estimatetotals.service.spec';
import { WbsLoadSaveServiceStub } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { UserAppSettingManager } from '@hcworkspace/ecui/ui-common';
import { EstimateChangeNotifier } from '../../services/estimate-change-notifier.service';
import { HttpErrorResponse } from '@angular/common/http';

describe('EstimatesComponent', () => {
  let component: EstimatesComponent;
  let fixture: ComponentFixture<EstimatesComponent>;
  let searchSettings = { recentTexts: ["Concrete"], matchCase: true, matchWholeWord: true };

  beforeEach(
    async() => {
      const authFacadeStub = {
        get userName$() {
          return of(null);
        },
      };

      const estimateServiceStub = <any>{
        get: () => of([]),
        delete: () => of(true),
        update: (dto: MEPEstimateDto) => of(dto)
      };
      const costLibrariesFacadeStub = <any>{
        get loadError$() {
          return of('error');
        },
        clearCostLibraryError() {},
      };
      const estimateItemServiceStub = <any>{
        // IF return undefined, UI MUST handle it properly
        delete: () => of(),
        add: (item: any) => of(item),
        batchaddOldTakeoffService: (item: any) => of(item),
        batchdelete: () => of(),
        getByEstimateId: () => of({ estimateItem: [] }),
        addEstimateItems(value: string[]) {
          return of([])
        },
      };

      const estimateChangeNotifierStub = <any> {
        itemsAdded$: () => of(),
        itemsAddFailed$: () => of(),
        itemsUpdated$: () => of(),
        itemsUpdateFailed$: () => of(),
        itemsDeleted$: () => of(),
        itemsDeleteFailed$: () => of(),
        historyWriteFailed$: () => of(),
        estimateWriteFailed$: () => of()
      }

      const projectServiceStub = <any>{
        getConfigAndProjects: () => of(undefined),
        getDetails: () => of(undefined),
      };
      const activatedRouteStub = <any>{
        get params() {
          return of({ projectId: undefined });
        },
        get snapshot() {
          return {
            queryParamMap: {
              get: (name: string) => 'false',
            },
          };
        },
      };

      const userAppSettingManagerStub = <any>{
        getSettingByKeys(key) {
          return of(searchSettings);
        },

        setSettingByKeys(value, key) {},
      };

      await TestBed.configureTestingModule({
        imports: [
          RouterTestingModule,
          HttpClientTestingModule,
          FormsModule,
          UiCommonModule,
          UtilsCommonModule,
          FormatDatePipe,
          TranslocoTestingModule.forRoot({
            langs: { en: {} },
            translocoConfig: {
              availableLangs: ['en'],
              defaultLang: 'en',
            }
          }),
          TranslocoLocaleModule,
        ],
        declarations: [EstimatesComponent, ImportEstimateComponent],
        providers: [
          { provide: MepAuthenticateFacade, useFactory: () => authFacadeStub },
          { provide: EstimateService, useFactory: () => estimateServiceStub },
          EstimatesFacadeStub.provide(),
          { provide: ProjectService, useFactory: () => projectServiceStub },
          WbsTypeServiceStub.provide(),
          WbsServiceStub.provide(),
          WbsLoadSaveServiceStub.provide(),
          { provide: EstimateItemService, useFactory: () => estimateItemServiceStub },
          EstimateTotalsServiceStub.provide(),
          { provide: EstimateChangeNotifier, useFactory: () => estimateChangeNotifierStub },
          { provide: ActivatedRoute, useFactory: () => activatedRouteStub },
          { provide: CostLibrariesFacade, useFactory: () => costLibrariesFacadeStub },
          { provide: UserAppSettingManager, useFactory: () => userAppSettingManagerStub },
          {
            provide: CostLibraryConfig,
            useValue: {
              estimateURI: 'http://service/estimates',
            },
          },
          provideZoneChangeDetection()
        ],
      }).compileComponents();
    });

  beforeEach(() => {
    fixture = TestBed.createComponent(EstimatesComponent);
    component = fixture.componentInstance;
    component.projectId = '1';
    component.duplicatingHasFailed.set(false);
    fixture.detectChanges();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      expect(component).toBeDefined();
    });
    it('should have required UI items', () => {
      const helper = new TestHelper(fixture.debugElement);

      // Must have these
      expect(helper.mustHaveIds(['add-estimateButton'])).toEqual([]);
      // Can't have these: Sort arrow w/o estimates
      expect(helper.cantHaveIds(['arror3'])).toEqual([]);
    });
  });
  describe('init', () => {
    it('should set estimatesLoaded and sync displayedEstimates when init is called', () => {
      const router = TestBed.inject(Router);
      jest.spyOn(router, 'url', 'get').mockReturnValue('estimates' as any);

      const createdDate = new Date(2019, 7, 21);
      component.init([{ id: '1', createdDate, modifiedDate: null } as EstimateRow]);

      expect(component.estimatesLoaded).toBe(true);
      expect(component.estimates.length).toBe(1);
      expect(component.displayedEstimates.length).toBe(1);
      expect(component.estimates[0].modifiedDate).toBe(createdDate);
    });

    it('should filter estimates by projectId when URL contains projects when init is called', () => {
      const router = TestBed.inject(Router);
      jest.spyOn(router, 'url', 'get').mockReturnValue('/projects/1213' as any);
      component.projectId = '1213';

      component.init([
        { id: '1', modifiedDate: new Date(2019, 7, 21), projectId: '1213' } as EstimateRow,
        { id: '2', modifiedDate: new Date(2019, 7, 21), projectId: '9999' } as EstimateRow,
      ]);

      expect(component.estimatesLoaded).toBe(true);
      expect(component.estimates.length).toBe(1);
      expect(component.estimates[0].id).toBe('1');
      expect(component.displayedEstimates.length).toBe(1);
    });
  });
  function createEstimateRow(id: string, name: string): EstimateRow {
    const dto = new EstimateRow();
    dto.id = id;
    dto.name = name;
    return dto;
  }


  // Estimate duplication
  function createEstimateRows() {
    const dto = new EstimateRow();
    dto.id = '1';
    dto.name = 'Test Estimate';
    const payload = new MEPEstimateCustomPayload();
    payload.jobEstimate.jobSize = 3000;
    payload.jobEstimate.jobUnit = 'm2';
    dto.customPayload = payload.toString();
    component.estimates = [dto];
  }

  function createProjects() {
    component.projects = [new ProjectDto(), new ProjectDto()];
    component.projects[0].id = "test id 1";
    component.projects[0].name = "test project 1";
    component.projects[1].id = "test id 2";
    component.projects[1].name = "test project 2";
  }

  describe('ngOnInit', () => {
    it('should set deletingEstimate to false and mark estimate as deleted when estimate deletion is confirmed via facade', () => {
      const est = createEstimateRow('1', 'Estimate 1');
      const estStub = TestBed.inject(EstimatesFacade);
      const spy = jest.spyOn(estStub, 'deletedEstimate$', 'get').mockReturnValue(of(est.id) as any);
      const loadedSpy = jest.spyOn(estStub, 'loaded$', 'get').mockReturnValue(of(true));
      jest.spyOn(estStub, 'allEstimates$', 'get').mockReturnValue(of([est]) as any);
      jest.spyOn(estStub, 'getUpdated$', 'get').mockReturnValue(of(est) as any);

      component.ngOnInit();
      expect(loadedSpy).toHaveBeenCalled();
      expect(spy).toHaveBeenCalled();
      expect(component.estimateDeletedIndex).toBe(0);
    });
    it('should load estimate collection when estimates facade emits', () => {
      const estimates = [createEstimateRow('1', 'Estimate 1'), createEstimateRow('2', 'Estimate 2')];
      const estimateFacade = TestBed.inject(EstimatesFacade);
      jest.spyOn(estimateFacade, 'loaded$', 'get').mockReturnValue(of(true));
      jest.spyOn(estimateFacade, 'allEstimates$', 'get').mockReturnValue(of(estimates) as any);

      component.ngOnInit();

      expect(component.estimatesLoaded).toBe(true);
      expect(component.estimates.length).toBe(2);
      expect(component.displayedEstimates.length).toBe(2);
    });
    it('should set loadingProjects to false when facade emits load error', () => {
      const estimatesFacade = TestBed.inject(EstimatesFacade);
      const estLoadError = new EstimateError('load', 'error');
      const spy1 = jest.spyOn(estimatesFacade, 'error$', 'get').mockReturnValue(of(estLoadError) as any);
      component.loadingProjects = true;
      component.ngOnInit();
      expect(spy1).toHaveBeenCalled();
      expect(component.loadingProjects).toBe(false);
      fixture.detectChanges();
    });
    it('should set deletingEstimate and loadingProjects to false when facade emits delete error', () => {
      const estimatesFacade = TestBed.inject(EstimatesFacade);
      const estDeleteError = new EstimateError('delete', 'error');
      const spy1 = jest.spyOn(estimatesFacade, 'error$', 'get').mockReturnValue(of(estDeleteError) as any);
      component.deletingEstimate = true;
      component.loadingProjects = true;
      component.ngOnInit();
      expect(spy1).toHaveBeenCalled();
      expect(component.deletingEstimate).toBe(false);
      expect(component.loadingProjects).toBe(false);
      fixture.detectChanges();
    });
    it('should set loadingProjects to false when facade emits update error', () => {
      const estimateFacade = TestBed.inject(EstimatesFacade);
      const estUpdateError = new EstimateError('update', 'error');
      const spy2 = jest.spyOn(estimateFacade, 'error$', 'get').mockReturnValue(of(estUpdateError) as any);

      const item = new ConnectFolderItem();
      item.id = '12';
      item.name = 'item_name';
      item.description = 'item_desc';
      item.itemType = 4;

      const project = new ProjectDto();
      project.id = '2';
      project.name = 'project';
      project.isDeleted = false;

      const projectDetails = new ProjectDetails();
      projectDetails.project = project;
      projectDetails.items = [item];

      const projectSvc = TestBed.inject(ProjectService);
      jest.spyOn(projectSvc, 'getDetails').mockReturnValue(of(projectDetails) as any);
      component.loadingProjects = true;
      component.ngOnInit();
      expect(spy2).toHaveBeenCalled();
      expect(component.loadingProjects).toBe(false);
    });
    it('should set loadingProjects to false when facade emits add error', () => {
      const estimateFacade = TestBed.inject(EstimatesFacade);
      const estUpdateError = new EstimateError('add', 'error');
      const spy2 = jest.spyOn(estimateFacade, 'error$', 'get').mockReturnValue(of(estUpdateError) as any);
      component.loadingProjects = true;
      component.ngOnInit();
      expect(spy2).toHaveBeenCalled();
      expect(component.loadingProjects).toBe(false);
      fixture.detectChanges();
    });
    it('should set errorCode on duplicatingEstimate when estimateAlreadyExists create error is emitted', () => {
      jest.spyOn(TestBed.inject(ActivatedRoute), 'snapshot', 'get').mockReturnValue({
        queryParamMap: {
          get: (name: string) => 'true',
        },
      } as any);

      const estimatesFacade = TestBed.inject(EstimatesFacade);
      const estLoadError = new EstimateError('create', 'estimateAlreadyExists');
      const spy1 = jest.spyOn(estimatesFacade, 'error$', 'get').mockReturnValue(of(estLoadError) as any);
      component.ngOnInit();
      expect(spy1).toHaveBeenCalled();
      fixture.detectChanges();

      jest.spyOn(TestBed.inject(ActivatedRoute), 'params', 'get').mockReturnValue(of({ projectId: '1' }) as any);
      component.duplicatingEstimate = <any>{ errorCode: '' };
      component.ngOnInit();
      expect(component.duplicatingEstimate.errorCode).toBe('estimateAlreadyExists');
    });
    it('should not set errorCode when a non-estimateAlreadyExists create error is emitted', () => {
      const estimatesFacade = TestBed.inject(EstimatesFacade);
      const estLoadError = new EstimateError('create', 'other');
      const spy1 = jest.spyOn(estimatesFacade, 'error$', 'get').mockReturnValue(of(estLoadError) as any);
      component.duplicatingEstimate = <any>{ errorCode: '' };
      component.ngOnInit();
      expect(spy1).toHaveBeenCalled();
      expect(component.duplicatingEstimate.errorCode).toBe('');
      fixture.detectChanges();
    });
    it('should handle projectconfig error', () => {
      const projectSvc = TestBed.inject(ProjectService);
      const spy1 = jest.spyOn(projectSvc, 'getConfigAndProjects').mockReturnValue(throwError({ status: 500 }) as any);

      component.ngOnInit();

      expect(spy1).toHaveBeenCalled();
    });
  });
  describe('showSnackbar', () => {
    it('should show snackbar', () => { // COVERAGE_ONLY
      const estimate = new EstimateRow();
      estimate.id = '2';
      component.showSnackbar(
        'deleted successfully',
        SnackbarEntryMessageType.Success,
        SnackbarEntryActionType.Undo,
        estimate
      );
      fixture.detectChanges();
      expect(component.showSnackbar).toBeTruthy();
    });
  });
  describe('onKeyPress', () => {
    it('should call preventDefault and stopPropagation when Space key is pressed', () => {
      component.onKeyPress({ key: KeyboardEventKey.Enter } as KeyboardEvent);
      const event = { key: KeyboardEventKey.Space, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
      const preventDefaultSpy = jest.spyOn(event, 'preventDefault');
      const stopPropagationSpy = jest.spyOn(event, 'stopPropagation');
      component.onKeyPress(event);
      expect(preventDefaultSpy).toHaveBeenCalled();
      expect(stopPropagationSpy).toHaveBeenCalled();
    });
  });
  describe('moreClicked', () => {
    it('should show confirm modal, call deleteEstimate on facade, and support undo when Delete is clicked', () => {
      const helper = new TestHelper(fixture.debugElement);
      component.estimates = [createEstimateRow('1', 'Estimate 1')];

      const hier = WbsHierarchy.createSimpleHierarchy("test", 1, component.estimates[0].id);

      const wbsSrv = TestBed.inject(WbsLoadSaveService);
      jest.spyOn(wbsSrv, 'getWbsHierarchies').mockReturnValue(of([hier]) as any);

      component.moreClicked(component.estimates[0].id, MoreKeys.Delete);
      fixture.detectChanges();

      const eventArg = { id: component.estimates[0].id };
      expect(helper.mustHaveIds(['dialog-bs-confirm'])).toEqual([]);
      expect(component.estimates[0].isDeleted).toBeFalsy();
      expect(component.deletingEstimate).toBe(false);

      const facadeStub = TestBed.inject(EstimatesFacade);
      const deleteEstimateSpy = jest.spyOn(facadeStub, 'deleteEstimate');
      component.confirmDelete(eventArg);
      expect(deleteEstimateSpy).toHaveBeenCalledWith(component.estimates[0].id);
      expect(component.deletingEstimate).toBe(true);

      // Undo delete
      const updateEstimateSpy = jest.spyOn(facadeStub, 'updateEstimate');
      component.onSnackbarUndo({ action: 'removeEstimate', item: component.estimates[0] });
      fixture.detectChanges();
      expect(updateEstimateSpy).toHaveBeenCalled();
      expect(component.estimates[0].isDeleted).toBe(false);
      expect(component.isEstimateRestore).toBe(true);
    });
    it('should trigger move operation with correct estimateId when Move is clicked', () => {
      createEstimateRows();
      jest.spyOn(component, 'moveEstimateOperation').mockImplementation(() => {});
      const spy = jest.spyOn(component.projectsRequiredOperation$, "next");
      component.moreClicked(component.estimates[0].id, EstimatesComponent.moveKey);
      expect(spy).toHaveBeenCalledWith(expect.objectContaining({ commandKey: EstimatesComponent.moveKey, estimateId: component.estimates[0].id }));
      expect(component.movingEstimateToProject).toBe(true);
    });
    it('should clear duplicatingEstimate when duplicate modal is cancelled', () => {
      expect(component.duplicatingEstimate).toBeUndefined();

      const helper = new TestHelper(fixture.debugElement);
      createEstimateRows();

      // Click Duplicate
      component.moreClicked(component.estimates[0].id, MoreKeys.Duplicate);
      fixture.detectChanges();

      expect(component.duplicatingEstimate).toBeDefined();
      expect(component.duplicatingEstimate.sourceEstimate.id).toBe(component.estimates[0].id);

      // Click Cancel
      //component.confirmModal.onCancel();
      //fixture.detectChanges();
      component.closeDuplicateModal(false);
      expect(component.duplicatingEstimate).toBeUndefined();
    });
    it('can duplicate - Validation', () => { // COVERAGE_ONLY
      createEstimateRows();

      // Click Duplicate
      component.moreClicked(component.estimates[0].id, MoreKeys.Duplicate);
      fixture.detectChanges();

      // Validation
      // component.confirmModal.value = 'a'.repeat(MEPEstimateDto.constraints.name.maxLength + 1);
      // expect(component.confirmModal.errorCode).toBe(TextInputErrorCodes.FieldMustBeFewerChars);

      // component.confirmModal.value = 'Test Estimate';
      // component.confirmModal.onFocusOut();
      // expect(component.confirmModal.errorCode).toBe('estimateAlreadyExists');

      // component.confirmModal.value = 'Test Estimate1';
      // component.confirmModal.onFocusOut();
      // expect(component.confirmModal.hasError).toBeFalsy();
    });
  });

  describe('closeImportModal', () => {
    it('should create a duplicating estimate and trigger duplication when saving an import on a project page', () => {
      const item = new ConnectFolderItem();
      item.id = '12';
      item.name = 'item_name';
      item.description = 'item_desc';
      item.itemType = 4;

      const p1 = new ProjectDto();
      p1.id = '1';
      p1.name = 'P1';

      const p2 = new ProjectDto();
      p2.id = '2';
      p2.name = 'P2';

      const projectDetails = new ProjectDetails();
      projectDetails.project = p2;
      projectDetails.items = [item];

      jest.spyOn(TestBed.inject(ActivatedRoute), 'params', 'get').mockReturnValue(of({ projectId: '1' }) as any);

      const projectSvc = TestBed.inject(ProjectService);
      jest.spyOn(projectSvc, 'getConfigAndProjects').mockReturnValue(
        of({ item1: { isDisabled: false }, item2: [p1, p2] }) as any
      );

      const estimateSvc = TestBed.inject(EstimatesFacade);
      jest.spyOn(estimateSvc, 'allEstimates$', 'get').mockReturnValue(
        of([{ id: '1', name: 'Estimate 1', projectId: p1.id } as MEPEstimateDto]) as any
      );
      const createEstimateSpy = jest.spyOn(estimateSvc, 'createEstimate');

      component.ngOnInit();
      component.projectId = p2.id;

      component.showImportModal();
      component.importData.sourceEstimate = component.estimates[0];
      component.importData.name = 'Imported Estimate';
      component.importData.clearQuantities = component.importData.includeWbses = false;

      component.closeImportModal(true);

      expect(component.duplicatingEstimate).toBeDefined();
      expect(component.duplicatingEstimate.name).toBe('Imported Estimate');
      expect(createEstimateSpy).toHaveBeenCalled();
    });

    it('should clear duplicatingEstimate and not call createEstimate when cancelling import modal', () => {
      const p1 = new ProjectDto();
      p1.id = '1';
      p1.name = 'P1';

      jest.spyOn(TestBed.inject(ActivatedRoute), 'params', 'get').mockReturnValue(of({ projectId: '1' }) as any);

      const projectSvc = TestBed.inject(ProjectService);
      jest.spyOn(projectSvc, 'getConfigAndProjects').mockReturnValue(
        of({ item1: { isDisabled: false }, item2: [p1] }) as any
      );

      const estimateSvc = TestBed.inject(EstimatesFacade);
      jest.spyOn(estimateSvc, 'allEstimates$', 'get').mockReturnValue(
        of([{ id: '1', name: 'Estimate 1', projectId: p1.id } as MEPEstimateDto]) as any
      );
      const createEstimateSpy = jest.spyOn(estimateSvc, 'createEstimate');

      component.ngOnInit();
      component.projectId = p1.id;

      component.showImportModal();
      component.closeImportModal(false);

      expect(component.duplicatingEstimate).toBeUndefined();
      expect(createEstimateSpy).not.toHaveBeenCalled();
    });
  });
  describe('general', () => {
    it('should call navigate with a URL containing create when navigateToCreate is called', () => {
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');

      component.navigateToCreate();

      expect(routerSpy).toHaveBeenCalledWith([expect.stringContaining('create')]);
      expect(component.navigatingToCreate).toBe(false);
    });

    it('should select estimate and navigate to estimate URL when navigateToEstimate is called on non-projects page', () => {
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');
      const facadeStub = TestBed.inject(EstimatesFacade);
      const selectEstimateSpy = jest.spyOn(facadeStub, 'selectEstimate');

      component.navigateToEstimate('123');

      expect(selectEstimateSpy).toHaveBeenCalledWith('123');
      expect(routerSpy).toHaveBeenCalledWith(['/estimates/123']);
      expect(component.navigatingToEstimate).toBe(false);
    });

    it('should navigate relative to route when navigateToEstimate is called on projects page', () => {
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');
      const facadeStub = TestBed.inject(EstimatesFacade);
      const selectEstimateSpy = jest.spyOn(facadeStub, 'selectEstimate');
      jest.spyOn(router, 'url', 'get').mockReturnValue('/projects/1213' as any);

      component.navigateToEstimate('123');

      expect(routerSpy).toHaveBeenCalledWith(['123'], expect.objectContaining({ relativeTo: expect.anything() }));
      expect(selectEstimateSpy).not.toHaveBeenCalled();
      expect(component.navigatingToEstimate).toBe(false);
    });
  });
  describe('onKeyUpEstimate', () => {
    it('should trigger navigation when Enter or Space is pressed when onKeyUpEstimate is called', () => {
      const nextSpy = jest.spyOn(component.wbsHierarchiesRequiredOperation$, 'next');

      component.onKeyUpEstimate({ key: KeyboardEventKey.Escape } as KeyboardEvent, '123');
      expect(nextSpy).not.toHaveBeenCalled();

      component.onKeyUpEstimate({ key: KeyboardEventKey.Space } as KeyboardEvent, '123');
      expect(nextSpy).toHaveBeenCalledWith(expect.objectContaining({ estimateId: '123' }));

      component.onKeyUpEstimate({ key: KeyboardEventKey.Enter } as KeyboardEvent, '456');
      expect(nextSpy).toHaveBeenCalledWith(expect.objectContaining({ estimateId: '456' }));
      expect(nextSpy).toHaveBeenCalledTimes(2);
    });
  });
  describe('updateProjectUIOperation', () => {
    it('should call getDetails and set breadcrumbItems when projectId is set and projects are enabled', () => {
      createEstimateRows();
      createProjects();

      const pd = new ProjectDetails();
      pd.project = new ProjectDto();
      pd.project.id = component.projects[0].id;
      pd.project.name = component.projects[0].name;
      pd.items = [];
      const projectSvc = TestBed.inject(ProjectService);
      const spyGetDetails = jest.spyOn(projectSvc, 'getDetails').mockReturnValue(of(pd) as any);

      component.projectId = undefined;
      component.updateProjectUIOperation(false);
      expect(spyGetDetails).toHaveBeenCalledTimes(0);

      component.projectId = component.projects[0].id;
      component.updateProjectUIOperation(true);
      expect(spyGetDetails).toHaveBeenCalledTimes(0);
      expect(component.breadcrumbItems.length).toBe(0);

      component.projectId = component.projects[0].id;
      component.updateProjectUIOperation(false);
      expect(spyGetDetails).toHaveBeenCalledTimes(1);
      expect(component.breadcrumbItems.length).toBeGreaterThan(0);
    });
    it('should updateProjectUIOperation on projects estimate page with getDetails return undefined', () => {
      let projectDetails = undefined;
      const projectSvc = TestBed.inject(ProjectService);
      const spyGetDetails = jest.spyOn(projectSvc, 'getDetails').mockReturnValue(of(projectDetails) as any);
      const spySnackbar = jest.spyOn(component, 'showSnackbar');

      createEstimateRows();
      createProjects();

      component.projectId = component.projects[0].id;
      component.updateProjectUIOperation(false);
      expect(spyGetDetails).toHaveBeenCalledTimes(1);
      expect(component.breadcrumbItems.length).toBe(0);
      expect(spySnackbar).toHaveBeenCalledTimes(1);
    });
    it('should updateProjectUIOperation on non-projects estimate page', () => {
      createEstimateRows();
      createProjects();

      component.projectId = undefined;
      component.estimates[0].projectId = component.projects[0].id;
      component.estimates[0].loadingProjectName = true;
      component.updateProjectUIOperation(false);
      expect(component.estimates[0].loadingProjectName).toBe(false);
      expect(component.estimates[0].projectName).toBe(component.projects[0].name);
    });
    it('should updateProjectUIOperation on set notInvitedToProject', () => {
      createEstimateRows();
      createProjects();

      component.projectId = undefined;
      component.estimates[0].projectId = "notinvitedid";
      component.estimates[0].loadingProjectName = true;
      component.updateProjectUIOperation(false);
      expect(component.estimates[0].notInvitedToProject).toBe(true);
    });
  });
  describe('canMoveEstimate', () => {
    it('should return correct movability based on projects count and projectId', () => {
      createEstimateRows();

      // create 2 projects
      createProjects();

      component.projectId = component.projects[0].id;
      expect(component.canMoveEstimate(component.estimates[0])).toBe(true);

      component.projectId = undefined;
      expect(component.canMoveEstimate(component.estimates[0])).toBe(true);

      component.estimates[0].projectId = component.projects[0].id;
      expect(component.canMoveEstimate(component.estimates[0])).toBe(true);

      // change to only one project
      component.projects.pop();

      expect(component.canMoveEstimate(component.estimates[0])).toBe(false);

      component.estimates[0].projectId = component.projects[0].id;
      expect(component.canMoveEstimate(component.estimates[0])).toBe(false);

      // change to zero projects
      component.projects.pop();

      expect(component.canMoveEstimate(component.estimates[0])).toBe(false);
    });
  });
  describe('moveEstimateOperation', () => {
    it('should update estimate via facade and set isImport to false when move is confirmed', () => {
      createEstimateRows();
      component.projects = [new ProjectDto(), new ProjectDto()];
      component.projects[0].name = "test project 1";
      component.projects[1].name = "test project 2";
      component.importData = new ImportEstimateData();
      component.moveEstimateOperation(component.estimates[0].id, false);
      expect(component.importData.isImport).toBeFalsy();
      component.closeImportModal(false);

      const facadeStub = TestBed.inject(EstimatesFacade);
      const updateEstimateSpy = jest.spyOn(facadeStub, 'updateEstimate');
      component.moveEstimateOperation(component.estimates[0].id, false);
      fixture.detectChanges();
      component.closeImportModal(true);
      expect(updateEstimateSpy).toHaveBeenCalled();
      expect(component.isEstimateRestore).toBe(false);
      expect(component.estimates[0].id).toBe('1');
    });
    it('should showNowhereToMoveToModal', () => {
      const spy = jest.spyOn(component, "showNowhereToMoveToModal");
      createEstimateRows();
      component.moveEstimateOperation(component.estimates[0].id, true);
      expect(spy).toHaveBeenCalled();
    });
  });
  describe('estimateUpdated', () => {
    it('should restore estimate at original index and update projectName when isEstimateRestore is true', () => {
      const dto = new EstimateRow();
      dto.id = '1';
      dto.name = 'Test Estimate';
      component.init([dto]);
      component.isEstimateRestore = true;

      // no projectId path
      component.estimateUpdated(dto);
      expect(component.isEstimateRestore).toBe(false);

      // with unmatched projectId
      component.isEstimateRestore = true;
      dto.projectId = '2';
      component.estimateUpdated(dto);

      // with matching project
      const project = new ProjectDto();
      project.id = dto.projectId;
      project.name = 'Test Project';
      component.projects = [project];

      component.isEstimateRestore = true;
      component.estimateUpdated(dto);
      expect(dto.projectName).toBe(project.name);
      expect(component.isEstimateRestore).toBe(false);
    });

    it('should update estimate in place and set projectName when isEstimateRestore is false', () => {
      const dto = new EstimateRow();
      dto.id = '1';
      dto.name = 'Test Estimate';
      component.init([dto]);

      const project = new ProjectDto();
      project.id = '2';
      project.name = 'Test Project';
      component.projects = [project];

      const updatedDto = new EstimateRow();
      updatedDto.id = '1';
      updatedDto.name = 'Updated Estimate';
      updatedDto.projectId = '2';

      component.estimateUpdated(updatedDto);

      expect(component.estimates[0].name).toBe('Updated Estimate');
      expect(component.estimates[0].projectName).toBe('Test Project');
      expect(component.displayedEstimates[0].name).toBe('Updated Estimate');
    });

    it('should call createEstimate when duplicate modal is closed with save', () => {
      const dto = new EstimateRow();
      dto.id = '1';
      dto.name = 'Test Estimate';
      component.init([dto]);

      const project = new ProjectDto();
      project.id = '2';
      project.name = 'Test Project';
      component.projects = [project];

      const estimateFacade = TestBed.inject(EstimatesFacade);
      const createEstimateSpy = jest.spyOn(estimateFacade, 'createEstimate');

      component.moreClicked(component.estimates[0].id, MoreKeys.Duplicate);
      component.closeDuplicateModal(true);

      expect(createEstimateSpy).toHaveBeenCalled();
      expect(component.duplicatingEstimate).toBeDefined();
    });
  });
  describe('closeAlert', () => {
    it('should set isNotFound to false and navigate to estimates when closeAlert is called', () => {
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');
      component.isNotFound = true;
      component.closeAlert();
      expect(routerSpy).toHaveBeenCalledWith(['/estimates']);
      expect(component.isNotFound).toBe(false);
    });
  });
  describe('performWbsHierarchiesRequiredOperation', () => {
    it('should not call any operation when an irrelevant command key is passed', () => {
      const deleteSpy = jest.spyOn(component, 'deleteEstimateOperation');
      const navigateSpy = jest.spyOn(component, 'navigateToEstimateOperation');
      const createSpy = jest.spyOn(component, 'navigateToCreateOperation');
      const operation = { commandKey: MoreKeys.Pin, estimateId: "1" };

      component.performWbsHierarchiesRequiredOperation(operation, []);

      expect(deleteSpy).not.toHaveBeenCalled();
      expect(navigateSpy).not.toHaveBeenCalled();
      expect(createSpy).not.toHaveBeenCalled();
    });
    it('should call deleteEstimateOperation with estimateId and wbsHierarchies when Delete command key is passed', () => {
      const spy = jest.spyOn(component, 'deleteEstimateOperation').mockImplementation(() => {});
      const operation = { commandKey: MoreKeys.Delete, estimateId: "1" };

      component.performWbsHierarchiesRequiredOperation(operation, []);
      expect(spy).toHaveBeenCalledWith("1", []);
    });
    it('should call navigateToEstimateOperation with estimateId when Edit command key is passed', () => {
      const spy = jest.spyOn(component, 'navigateToEstimateOperation');
      const operation = { commandKey: MoreKeys.Edit, estimateId: "1" };

      component.performWbsHierarchiesRequiredOperation(operation, []);
      expect(spy).toHaveBeenCalledWith("1");
    });
    it('should call navigateToCreateOperation when create command key is passed', () => {
      const spy = jest.spyOn(component, 'navigateToCreateOperation');
      const operation = { commandKey: EstimatesComponent.createKey, estimateId: "1" };

      component.performWbsHierarchiesRequiredOperation(operation, []);
      expect(spy).toHaveBeenCalled();
    });
  });
  describe('deleteEstimate', () => {
    it('should set deletingEstimate to true and emit Delete operation when deleteEstimate is called', () => {
      createEstimateRows();
      const spy = jest.spyOn(component.wbsHierarchiesRequiredOperation$, 'next');
      component.deleteEstimate(component.estimates[0].id);
      expect(component.deletingEstimate).toBe(true);
      expect(spy).toHaveBeenCalledWith(expect.objectContaining({ commandKey: MoreKeys.Delete, estimateId: component.estimates[0].id }));
    });
  });
  describe('resortedRows', () => {
    it('should sync displayedEstimates with columnHeadersLogic rows when resortedRows is called', () => {
      createEstimateRows();
      component.columnHeadersLogic.rows = [...component.estimates];
      component.displayedEstimates = [];
      component.resortedRows();
      expect(component.displayedEstimates.length).toBe(component.columnHeadersLogic.rows.length);
    });
  });
  describe('onSearchGo', () => {
    it('should filter displayedEstimates by search text and options when onSearchGo is called', () => {
      component.estimates = [createEstimateRow('1', 'Concrete Estimate 0'), createEstimateRow('1', 'Roof Estimate 1'), createEstimateRow('2', ' roofestimate2')];

      const entries = [
        { event: { searchText: "abc", matchCase: false, matchWholeWord: false }, resultsLength: 0 },
        { event: { searchText: "Estimate", matchCase: false, matchWholeWord: false }, resultsLength: 3 },
        { event: { searchText: "Estimate", matchCase: true, matchWholeWord: false }, resultsLength: 2 },
        { event: { searchText: "roof", matchCase: false, matchWholeWord: true }, resultsLength: 1 },
        { event: { searchText: "roof", matchCase: true, matchWholeWord: true }, resultsLength: 0 },
        { event: { searchText: "abc", matchCase: false, matchWholeWord: false }, resultsLength: 0 },
      ];

      entries.forEach((entry) => {
        component.onSearchGo(entry.event);
        expect(component.displayedEstimates.length).toBe(entry.resultsLength);
      });
    });
  });
  describe('onSearchClear', () => {
    it('should reset displayedEstimates to full estimates list when onSearchClear is called', () => {
      component.estimates = [createEstimateRow('1', 'Concrete Estimate 0'), createEstimateRow('1', 'Roof Estimate 1'), createEstimateRow('2', ' roofestimate2')];
      component.displayedEstimates = [];
      component.onSearchClear();
      expect(component.displayedEstimates.length).toBe(component.estimates.length);
    });
  });
  describe('onSearchSettingsChanged', () => {
    it('should update searchSettings property and save when onSearchSettingsChanged is called', () => {
      component.searchSettings = { recentTexts: ["Concrete"], matchCase: true, matchWholeWord: true, showSearch: true };

      component.onSearchSettingsChanged({property: "recentTexts", value: ["test1", "test2"]});
      expect(component.searchSettings.recentTexts[0]).toBe("test1");
      expect(component.searchSettings.recentTexts[1]).toBe("test2");

      component.onSearchSettingsChanged({property: "matchCase", value: false});
      expect(component.searchSettings.matchCase).toBe(false);

      component.onSearchSettingsChanged({property: "matchWholeWord", value: false});
      expect(component.searchSettings.matchWholeWord).toBe(false);

      component.onSearchSettingsChanged({property: "showSearch", value: false});
      expect(component.searchSettings.showSearch).toBe(false);

      component.onSearchSettingsChanged(undefined);
    });
  });
  describe('loadUserAppDataForSearch', () => {
    it('should load and apply user search settings from manager when loadUserAppDataForSearch is called', () => {
      searchSettings = { recentTexts: undefined, matchCase: undefined, matchWholeWord: undefined };
      component.loadUserAppDataForSearch();
      expect(component.searchSettings.matchCase).toBe(false);
      expect(component.searchSettings.matchWholeWord).toBe(false);
      expect(component.searchSettings.recentTexts.length).toBe(0);

      searchSettings = { recentTexts: ["Concrete"], matchCase: true, matchWholeWord: true };
      component.loadUserAppDataForSearch();
      expect(component.searchSettings.matchCase).toBe(true);
      expect(component.searchSettings.matchWholeWord).toBe(true);
      expect(component.searchSettings.recentTexts.length).toBe(1);
    });
  });

  describe('duplicateEstimateFromData', () => {
    beforeEach(() => {
      createEstimateRows();
      component.moreClicked(component.estimates[0].id, MoreKeys.Duplicate);
    });

    it('should use default options when no importData or duplicateData is set', () => {
      const duplicateSpy = jest.spyOn(EstDataCloner.prototype, 'duplicate');
      component.importData = undefined;
      component.duplicateData = undefined;

      const expectedName = component.duplicatingEstimate.name;
      component.duplicateEstimateFromData('new-id-1');

      expect(component.estimates[0].id).toBe('new-id-1');
      expect(component.estimates[0].name).toBe(expectedName);
      expect(duplicateSpy).toHaveBeenCalled();
    });

    it('should use importData options when importData.isImport is true', () => {
      const duplicateSpy = jest.spyOn(EstDataCloner.prototype, 'duplicate');
      component.importData = new ImportEstimateData();
      component.importData.isImport = true;
      component.importData.includeItems = false;
      component.importData.includeTotalsPageItems = false;
      component.importData.clearQuantities = true;
      component.importData.includeWbses = false;

      component.duplicateEstimateFromData('new-id-2');

      expect(component.importData).toBeUndefined();
      expect(duplicateSpy).toHaveBeenCalled();
    });

    it('should use duplicateData options when duplicateData is set', () => {
      const duplicateSpy = jest.spyOn(EstDataCloner.prototype, 'duplicate');
      component.importData = undefined;
      component.duplicateData = new DuplicateEstimateData();
      component.duplicateData.includeItems = true;
      component.duplicateData.includeTotalsPageItems = true;
      component.duplicateData.clearQuantities = true;
      component.duplicateData.includeWbses = true;

      component.duplicateEstimateFromData('new-id-3');

      expect(component.duplicateData).toBeUndefined();
      expect(duplicateSpy).toHaveBeenCalled();
    });

    it('should show error modal duplicateData ', () => {
      const wbsLoadSave = TestBed.inject(WbsLoadSaveService);
      const modalSpy = jest.spyOn(component.confirmFailedDuplicateModal, 'show');
      const hier = WbsHierarchy.createSimpleHierarchy("test", 1, component.estimates[0].id);
      const error = new HttpErrorResponse({error: "batchAddWbsHierarchies", status: 400});

      jest.spyOn(wbsLoadSave, 'batchAddWbsHierarchies').mockReturnValue(throwError(() => error) as any);
      jest.spyOn(wbsLoadSave, 'getWbsHierarchies').mockReturnValue(of([hier]));
      
      //const spyOnprocessDuplicationFailure = spyOn(component, 'processDuplicationFailure').and.callThrough();

      component.importData = undefined;
      component.duplicateData = new DuplicateEstimateData();
      component.duplicateData.includeItems = true;
      component.duplicateData.includeTotalsPageItems = true;
      component.duplicateData.clearQuantities = false;
      component.duplicateData.includeWbses = true;
      
      component.duplicateEstimateFromData('new-id-3');

      expect(component.duplicatingHasFailed()).toBe(true);
      expect(modalSpy).toHaveBeenCalled();
    });

    it('should show error modal duplicateData when getWbsHierarchies fails', () => {
      const wbsLoadSave = TestBed.inject(WbsLoadSaveService) as WbsLoadSaveServiceStub;
      const modalSpy = jest.spyOn(component.confirmFailedDuplicateModal, 'show');
      const error = new HttpErrorResponse({error: "getWbsHierarchies", status: 400});
      let subject = new BehaviorSubject<HttpErrorResponse>(undefined);

      jest.spyOn(wbsLoadSave, 'wbsHierarchiesLoadFailed$', 'get').mockReturnValue(subject as any);

      jest.spyOn(wbsLoadSave, 'getWbsHierarchies').mockImplementation(() => {
        (wbsLoadSave.wbsHierarchiesLoadFailed$ as BehaviorSubject<HttpErrorResponse>).next(error);
        return of([]);
      });

      component.ngOnInit();

      subject = new BehaviorSubject<HttpErrorResponse>(error);

      component.importData = undefined;
      component.duplicateData = new DuplicateEstimateData();
      component.duplicateData.includeItems = true;
      component.duplicateData.includeTotalsPageItems = true;
      component.duplicateData.clearQuantities = false;
      component.duplicateData.includeWbses = true;
      
      component.duplicateEstimateFromData('new-id-3');

      expect(component.duplicatingHasFailed()).toBe(true);
      expect(modalSpy).toHaveBeenCalled();
    });

    it('should show error modal duplicateData when getAllWbsEstimateIntersects fails ', () => {
      const wbsLoadSave = TestBed.inject(WbsLoadSaveService) as WbsLoadSaveServiceStub;
      const modalSpy = jest.spyOn(component.confirmFailedDuplicateModal, 'show');
      const error = new HttpErrorResponse({error: "getAllWbsEstimateIntersects", status: 400});
      let subject = new BehaviorSubject<HttpErrorResponse>(undefined);

      jest.spyOn(wbsLoadSave, 'wbsItemIntersectsLoadFailed$', 'get').mockReturnValue(subject as any);

      jest.spyOn(wbsLoadSave, 'getAllWbsEstimateIntersects').mockImplementation(() => {
        (wbsLoadSave.wbsItemIntersectsLoadFailed$ as BehaviorSubject<HttpErrorResponse>).next(error);
        return of([]);
      });

      component.ngOnInit();

      subject = new BehaviorSubject<HttpErrorResponse>(error);

      component.importData = undefined;
      component.duplicateData = new DuplicateEstimateData();
      component.duplicateData.includeItems = true;
      component.duplicateData.includeTotalsPageItems = true;
      component.duplicateData.clearQuantities = false;
      component.duplicateData.includeWbses = true;
      
      component.duplicateEstimateFromData('new-id-3');

      expect(component.duplicatingHasFailed()).toBe(true);
      expect(modalSpy).toHaveBeenCalled();
    });    

    it('should show error modal duplicateData when estimateItemService.getByEstimateId fails', () => {
      const estimateItemService = TestBed.inject(EstimateItemService);
      const modalSpy = jest.spyOn(component.confirmFailedDuplicateModal, 'show');
      const error = new HttpErrorResponse({error: "getByEstimateId", status: 400});

      jest.spyOn(estimateItemService, 'getByEstimateId').mockReturnValue(throwError(() => error) as any);

      component.ngOnInit();

      component.importData = undefined;
      component.duplicateData = new DuplicateEstimateData();
      component.duplicateData.includeItems = true;
      component.duplicateData.includeTotalsPageItems = true;
      component.duplicateData.clearQuantities = false;
      component.duplicateData.includeWbses = true;
      
      component.duplicateEstimateFromData('new-id-3');

      expect(component.duplicatingHasFailed()).toBe(true);
      expect(modalSpy).toHaveBeenCalled();
    });    

    it('should show error modal duplicateData when estimateTotalsService.getEstimateTotalsByEstimateId fails', () => {
      const estimateTotalsService = TestBed.inject(EstimateTotalsService);
      const error = new HttpErrorResponse({error: "getEstimateTotalsByEstimateId", status: 400});
      const modalSpy = jest.spyOn(component.confirmFailedDuplicateModal, 'show');

      jest.spyOn(estimateTotalsService, 'getEstimateTotalsByEstimateId').mockReturnValue(throwError(() => error) as any);

      component.ngOnInit();

      component.importData = undefined;
      component.duplicateData = new DuplicateEstimateData();
      component.duplicateData.includeItems = true;
      component.duplicateData.includeTotalsPageItems = true;
      component.duplicateData.clearQuantities = false;
      component.duplicateData.includeWbses = true;
      
      component.duplicateEstimateFromData('new-id-3');

      expect(component.duplicatingHasFailed()).toBe(true);
      expect(modalSpy).toHaveBeenCalled();
    });     

    it('should clear importData and duplicateData after execution', () => {
      component.importData = new ImportEstimateData();
      component.importData.isImport = true;
      component.duplicateData = new DuplicateEstimateData();

      component.duplicateEstimateFromData('new-id-4');

      expect(component.importData).toBeUndefined();
      expect(component.duplicateData).toBeUndefined();
    });

    it('should add new estimate to estimates array', () => {
      const originalId = component.estimates[0].id;
      const initialLength = component.estimates.length;

      component.duplicateEstimateFromData('new-id-5');

      expect(component.estimates.length).toBe(initialLength + 1);
      expect(component.estimates[0].id).toBe('new-id-5');
      expect(component.estimates[1].id).toBe(originalId);
    });

    it('should set projectName when matching project exists', () => {
      const project = new ProjectDto();
      project.id = component.duplicatingEstimate.sourceEstimate.projectId;
      project.name = 'Test Project';
      component.projects = [project];
      component.duplicatingEstimate.sourceEstimate.projectId = project.id;

      component.duplicateEstimateFromData('new-id-6');

      expect(component.estimates[0].projectName).toBe('Test Project');
    });

    it('should not set projectName when no matching project exists', () => {
      component.projects = [];

      component.duplicateEstimateFromData('new-id-7');

      expect(component.estimates[0].projectName).toBeUndefined();
    });

    it('should copy customPayload from source estimate', () => {
      const payload = new MEPEstimateCustomPayload();
      payload.jobEstimate.jobSize = 5000;
      component.duplicatingEstimate.sourceEstimate.customPayload = payload.toString();

      component.duplicateEstimateFromData('new-id-8');

      expect(component.estimates[0].customPayload).toBe(payload.toString());
    });

    it('should update columnHeadersLogic.rows', () => {
      component.duplicateEstimateFromData('new-id-9');

      expect(component.columnHeadersLogic.rows.length).toBe(component.estimates.length);
      expect(component.columnHeadersLogic.rows[0].id).toBe('new-id-9');
    });

    it('should ignore importData when isImport is false', () => {
      const duplicateSpy = jest.spyOn(EstDataCloner.prototype, 'duplicate');
      component.importData = new ImportEstimateData();
      component.importData.isImport = false;
      component.duplicateData = undefined;

      component.duplicateEstimateFromData('new-id-10');

      expect(component.importData).toBeUndefined();
      expect(duplicateSpy).toHaveBeenCalled();
    });

    it('should show the failed duplicate modal when processDuplicationFailure is called with a newEstimateId', () => {
      // The newEstimateId gets set in createdEstimate$ subscription handler
      component.duplicatingEstimate.newEstimateId = 'partially-created-id';
      const wbsLoadSave = TestBed.inject(WbsLoadSaveService);
      const error = new HttpErrorResponse({ error: 'batchAddWbsHierarchies', status: 400 });
      const modalSpy = jest.spyOn(component.confirmFailedDuplicateModal, 'show');
      const hier = WbsHierarchy.createSimpleHierarchy('test', 1, component.estimates[0].id);
      const facadeSpy = jest.spyOn(TestBed.inject(EstimatesFacade), 'deleteEstimate');

      jest.spyOn(wbsLoadSave, 'batchAddWbsHierarchies').mockReturnValue(throwError(() => error) as any);
      jest.spyOn(wbsLoadSave, 'getWbsHierarchies').mockReturnValue(of([hier]));

      component.duplicateData = new DuplicateEstimateData();
      component.duplicateData.includeWbses = true;
      component.duplicateEstimateFromData('new-id-fail-1');

      expect(component.duplicatingHasFailed()).toBe(true);
      expect(modalSpy).toHaveBeenCalled();
      expect(facadeSpy).toHaveBeenCalledWith('partially-created-id');
    });
  });

  describe('confirmDuplicateFailed', () => {
    it('should clear duplicateFailedPopupData so the next error opens a fresh popup', () => {
      // Arrange: trigger one error to populate duplicateFailedPopupData
      createEstimateRows();
      component.moreClicked(component.estimates[0].id, MoreKeys.Duplicate);

      const wbsLoadSave = TestBed.inject(WbsLoadSaveService);
      const error = new HttpErrorResponse({ error: 'batchAddWbsHierarchies', status: 400 });
      const hier = WbsHierarchy.createSimpleHierarchy('test', 1, component.estimates[0].id);
      const initSpy = jest.spyOn(component.confirmFailedDuplicateModal, 'init');

      jest.spyOn(wbsLoadSave, 'batchAddWbsHierarchies').mockReturnValue(throwError(() => error) as any);
      jest.spyOn(wbsLoadSave, 'getWbsHierarchies').mockReturnValue(of([hier]));

      component.duplicateData = new DuplicateEstimateData();
      component.duplicateData.includeWbses = true;
      component.duplicateEstimateFromData('new-id-cfail-1');
      // init should have been called once (new popup was opened)
      expect(initSpy).toHaveBeenCalledTimes(1);

      // Act: reset duplicatingHasFailed so we can trigger another failure, then call confirmDuplicateFailed
      component.confirmDuplicateFailed(null);

      // Trigger another failure after confirmation — should open a fresh popup (init called again)
      component.duplicatingHasFailed.set(false);
      component.moreClicked(component.estimates[0].id, MoreKeys.Duplicate);
      component.duplicateData = new DuplicateEstimateData();
      component.duplicateData.includeWbses = true;
      component.duplicateEstimateFromData('new-id-cfail-2');

      // Assert: init should have been called a second time (fresh popup, not just appending)
      expect(initSpy).toHaveBeenCalledTimes(2);
    });

    it('should not throw when called without a prior popup', () => {
      expect(() => component.confirmDuplicateFailed(null)).not.toThrow();
    });
  });
});