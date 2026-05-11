import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { of, throwError } from 'rxjs';

import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import {
  EstimateError,
  EstimateItemService,
  EstimateService,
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
  WbsTypeService,
  WbsItemDto,
  WbsLoadSaveService,
  WbsHierarchy,
} from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { CostLibrariesFacade } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library-service/data-access';
import { ImportEstimateComponent, ImportEstimateData } from '../../components/import-estimate/import-estimate.component';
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
import { EstimateItem } from '../../data/EstimateItem';
import { EstimateTotalsServiceStub } from 'libs/ecui/shared/estimates/data-access/src/lib/services/estimatetotals.service.spec';
import { WbsLoadSaveServiceStub } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { UserAppSettingManager } from '@hcworkspace/ecui/ui-common';
import { EstimateChangeNotifier } from '../../services/EstimateDataAccess';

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
    it('should handle estimates', () => {
      const router = TestBed.inject(Router);
      const routeSpy = spyOnProperty(router, 'url', 'get').and.returnValue('estimates' as any);

      component.init([{ id: '1', createdDate: new Date(2019, 7, 21), modifiedDate: null } as EstimateRow]);
      expect(component.estimatesLoaded).toBeTruthy();
      expect(component.estimates[0].modifiedDate).toBeTruthy();

      routeSpy.and.returnValue('/projects/1213' as any);
      component.projectId = '1';

      component.init([{ id: '1', modifiedDate: new Date(2019, 7, 21), projectId: '1213' } as EstimateRow]);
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
    it('Coverage - ngOnInit', () => { // COVERAGE_ONLY
      const est = createEstimateRow('1', 'Estimate 1');
      const estStub = TestBed.inject(EstimatesFacade);
      const spy = spyOnProperty(estStub, 'deletedEstimate$').and.returnValue(of(est.id) as any);
      const loadedSpy = spyOnProperty(estStub, 'loaded$').and.returnValue(of(true));
      spyOnProperty(estStub, 'allEstimates$').and.returnValue(of([est]) as any);
      spyOnProperty(estStub, 'getUpdated$').and.returnValue(of(est) as any);
      // Must call moreClicked to set up duplicatingEstimate
      //spyOnProperty(estStub, 'createdEstimate$').and.returnValue(of(est.id));

      component.ngOnInit();
      expect(loadedSpy).toHaveBeenCalled();
      expect(spy).toHaveBeenCalled();
      expect(component.estimateDeletedIndex).toBe(0);
    });
    it('should load estimate collection', () => {
      const estimates = [createEstimateRow('1', 'Estimate 1'), createEstimateRow('2', 'Estimate 2')];
      const estimateFacade = TestBed.inject(EstimatesFacade);
      const loadedSpy = spyOnProperty(estimateFacade, 'loaded$').and.returnValue(of(true));
      const allEstimatesSpy = spyOnProperty(estimateFacade, 'allEstimates$').and.returnValue(of(estimates) as any);
      const spy = spyOn(component, 'init');
      component.ngOnInit();

      expect(loadedSpy).toHaveBeenCalled();
      expect(allEstimatesSpy).toHaveBeenCalled();
      expect(spy).toHaveBeenCalledWith(estimates);
    });
    it('error check with estimateFacade while loading', () => {
      const estimatesFacade = TestBed.inject(EstimatesFacade);
      const estLoadError = new EstimateError('load', 'error');
      const spy1 = spyOnProperty(estimatesFacade, 'error$').and.returnValue(of(estLoadError) as any);
      component.ngOnInit();
      expect(spy1).toHaveBeenCalled();
      fixture.detectChanges();
    });
    it('error check with estimateFacade while delete', () => {
      const estimatesFacade = TestBed.inject(EstimatesFacade);
      const estDeleteError = new EstimateError('delete', 'error');
      const spy1 = spyOnProperty(estimatesFacade, 'error$').and.returnValue(of(estDeleteError) as any);
      component.ngOnInit();
      expect(spy1).toHaveBeenCalled();
      fixture.detectChanges();
    });
    it('error check with estimateFacade while update', () => {
      const estimateFacade = TestBed.inject(EstimatesFacade);
      const estUpdateError = new EstimateError('update', 'error');
      const spy2 = spyOnProperty(estimateFacade, 'error$').and.returnValue(of(estUpdateError) as any);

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
      spyOn(projectSvc, 'getDetails').and.returnValue(of(projectDetails) as any);
      component.ngOnInit();
      expect(spy2).toHaveBeenCalled();
    });
    it('error check with estimateFacade', () => {
      const estimateFacade = TestBed.inject(EstimatesFacade);
      const estUpdateError = new EstimateError('add', 'error');
      const spy2 = spyOnProperty(estimateFacade, 'error$').and.returnValue(of(estUpdateError) as any);
      component.ngOnInit();
      expect(spy2).toHaveBeenCalled();
      fixture.detectChanges();
    });
    it('Estimate duplication error - estimateAlreadyExists', () => {
      spyOnProperty(TestBed.inject(ActivatedRoute), 'snapshot').and.returnValue({
        queryParamMap: {
          get: (name: string) => 'true',
        },
      } as any);

      const estimatesFacade = TestBed.inject(EstimatesFacade);
      const estLoadError = new EstimateError('create', 'estimateAlreadyExists');
      const spy1 = spyOnProperty(estimatesFacade, 'error$').and.returnValue(of(estLoadError) as any);
      component.ngOnInit();
      expect(spy1).toHaveBeenCalled();
      fixture.detectChanges();

      spyOnProperty(TestBed.inject(ActivatedRoute), 'params').and.returnValue(of({ projectId: '1' }) as any);
      component.duplicatingEstimate = <any>{ errorCode: '' };
      component.ngOnInit();
      expect(component.duplicatingEstimate.errorCode).toBeDefined();
    });
    it('Estimate duplication error - other', () => {
      const estimatesFacade = TestBed.inject(EstimatesFacade);
      const estLoadError = new EstimateError('create', 'other');
      const spy1 = spyOnProperty(estimatesFacade, 'error$').and.returnValue(of(estLoadError) as any);
      component.ngOnInit();
      expect(spy1).toHaveBeenCalled();
      fixture.detectChanges();
    });
    it('should handle projectconfig error', () => {
      const projectSvc = TestBed.inject(ProjectService);
      const spy1 = spyOn(projectSvc, 'getConfigAndProjects').and.returnValue(throwError({ status: 500 }) as any);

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
    it('onKeyPress', () => {
      component.onKeyPress({ key: KeyboardEventKey.Enter } as KeyboardEvent);
      const event = { key: KeyboardEventKey.Space, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
      const spy = spyOn(event, 'preventDefault');
      component.onKeyPress(event);
      expect(spy).toHaveBeenCalled();
    });
  });
  describe('moreClicked', () => {
    it('can delete', () => {
      const helper = new TestHelper(fixture.debugElement);
      component.estimates = [createEstimateRow('1', 'Estimate 1')];

      const hier = WbsHierarchy.createSimpleHierarchy("test", 1, component.estimates[0].id);

      // Click Delete
      const wbsSrv = TestBed.inject(WbsLoadSaveService);
      const spy2 = spyOn(wbsSrv, 'getWbsHierarchies').and.returnValue(of([hier]) as any);

      component.moreClicked(component.estimates[0].id, MoreKeys.Delete);
      fixture.detectChanges();

      const eventArg = { id: component.estimates[0].id };
      expect(helper.mustHaveIds(['dialog-bs-confirm'])).toEqual([]);
      expect(component.estimates[0].isDeleted).toBeFalsy();

      //OK delete
      const facadeStub = TestBed.inject(EstimatesFacade);
      const svc = spyOn(facadeStub, 'deleteEstimate');
      //const spy1 = spyOn(wbsFacadeStub, 'deleteWbsType');
      component.confirmDelete(eventArg);
      expect(svc).toHaveBeenCalled();
      //expect(spy1).toHaveBeenCalled();

      // Undo delete
      const wbsType = new WbsTypeDto();
      wbsType.clientId = component.estimates[0].id;
      wbsType.wbsTypeClient = WbsTypeClients.estimate;
      const svc1 = spyOn(facadeStub, 'updateEstimate');
      component.onSnackbarUndo({ action: 'removeEstimate', item: component.estimates[0] });
      fixture.detectChanges();
      expect(svc1).toHaveBeenCalled();
      expect(component.estimates[0].isDeleted).toBeFalsy();
      expect(component.isEstimateRestore).toBe(true);
    });
    it('should allow move estimate', () => {
      createEstimateRows();
      const spy = spyOn(component.projectsRequiredOperation$, "next");
      component.moreClicked(component.estimates[0].id, EstimatesComponent.moveKey);
      expect(spy).toHaveBeenCalled();
    });
    it('can duplicate - Cancel', () => {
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
  describe('duplicateEstimateFromData', () => {
    it('should create new estimate row and sort when estimate not found in list', () => {
      createEstimateRows();
      component.init(component.estimates);

      // Click Duplicate
      component.moreClicked(component.estimates[0].id, MoreKeys.Duplicate);
      fixture.detectChanges();

      // Click OK
      component.closeDuplicateModal(true);

      // Save expected name before duplicateEstimateFromData (which may clear duplicatingEstimate)
      const expectedName = component.duplicatingEstimate.name;

      // Do NOT push dup into estimates — exercise the !newEst branch
      const newId = 'new-duplicate-id';
      component.duplicateEstimateFromData(newId);

      const newEst = component.estimates.find((e) => e.id === newId);
      expect(newEst).toBeDefined();
      expect(newEst.name).toBe(expectedName);
      expect(newEst.modifiedDate).toBeDefined();
      expect(component.displayedEstimates.find((e) => e.id === newId)).toBeDefined();
      expect(component.columnHeadersLogic.rows.length).toBe(component.displayedEstimates.length);
    });
    
    it('can duplicate - OK w/o EI and WT', () => {
      createEstimateRows();

      // Click Duplicate
      component.moreClicked(component.estimates[0].id, MoreKeys.Duplicate);
      fixture.detectChanges();

      // Click OK
      //component.confirmOk({});
      component.closeDuplicateModal(true);

      //expect(component.duplicatingEstimate.name).toBe(component.confirmModal.value);

      // Setup for duplication
      const dup = new EstimateRow();
      dup.id = '2';
      dup.name = component.duplicatingEstimate.name;
      component.estimates.push(dup);

      component.duplicateEstimateFromData(dup.id);
      expect(component.estimates.length).toBe(2);
      expect(component.estimates[1].id).toBe('2');
    });
    it('can duplicate - OK w/o WT', () => {
      createEstimateRows();

      // Click Duplicate
      component.moreClicked(component.estimates[0].id, MoreKeys.Duplicate);
      fixture.detectChanges();
      expect(component.duplicatingEstimate).toBeDefined();

      // Click OK
      //component.confirmOk({});
      component.closeDuplicateModal(true);
      //expect(component.duplicatingEstimate.name).toBe(component.confirmModal.value);

      // Setup for duplication
      const dup = new EstimateRow();
      dup.id = '2';
      dup.name = component.duplicatingEstimate.name;
      component.estimates.push(dup);

      const workBreakDownIds: { [wbsTypeCode: string]: string } = {};
      // 1 sys wt
      workBreakDownIds['UniFormat_3'] = '10';
      const item = new EstimateItem(component.estimates[0].id, '1');
      item.costs = {};
      item.workBreakDownIds = workBreakDownIds;

      const eiSvc = TestBed.inject(EstimateItemService);
      spyOn(eiSvc, 'getByEstimateId').and.returnValue(of({ estimateItem: [item] }) as any);
      component.duplicateEstimateFromData(dup.id);
    });
    it('can duplicate - OK', () => {
      createEstimateRows();

      // Create a hierarchy w/ 2 levels
      const estWt = new WbsTypeDto();
      estWt.name = 'Est WBS';
      estWt.code = estWt.name.toIdentifier();
      estWt.clientId = component.estimates[0].id;
      estWt.wbsTypeClient = WbsTypeClients.estimate;
      estWt.id = '1';
      estWt.rootWorkBreakDownTypeId = estWt.id;
      component.wbsCache.allHierarchyWbsTypes = [estWt];

      const lvl1 = new WbsTypeDto();
      lvl1.name = 'Level 1';
      lvl1.code = lvl1.name.toIdentifier();
      lvl1.clientId = component.estimates[0].id;
      lvl1.wbsTypeClient = WbsTypeClients.estimate;
      lvl1.id = '2';
      lvl1.rootWorkBreakDownTypeId = estWt.id;

      const lvl2 = new WbsTypeDto();
      lvl2.name = 'Level 2';
      lvl2.code = lvl2.name.toIdentifier();
      lvl2.clientId = component.estimates[0].id;
      lvl2.wbsTypeClient = WbsTypeClients.estimate;
      lvl2.id = '3';
      lvl2.rootWorkBreakDownTypeId = estWt.id;

      const wbs1 = new WbsItemDto();
      wbs1.name = 'name1';
      wbs1.code = 'code1';
      wbs1.id = '1';
      wbs1.workBreakDownTypeId = lvl1.id;
      wbs1.rootWorkBreakDownTypeId = estWt.id;

      const wbs2 = new WbsItemDto();
      wbs2.name = 'name2';
      wbs2.code = 'code2';
      wbs2.id = '2';
      wbs2.workBreakDownTypeId = lvl2.id;
      wbs2.parentWorkBreakDownId = wbs1.id;
      wbs2.rootWorkBreakDownTypeId = estWt.id;

      component.wbsCache.allWbses = [wbs1, wbs2];

      // Click Duplicate
      component.moreClicked(component.estimates[0].id, MoreKeys.Duplicate);
      fixture.detectChanges();
      expect(component.duplicatingEstimate).toBeDefined();

      // Change name
      // component.duplicatePopup.data.name = component.estimates[0].name + '.1';

      // Click OK
      const facade = TestBed.inject(EstimatesFacade);
      const spy = spyOn(facade, 'createEstimate');
      //component.confirmOk({});
      component.closeDuplicateModal(true);
      expect(spy).toHaveBeenCalled();
      //expect(component.duplicatingEstimate.name).toBe(component.duplicatePopup.data.name);

      // Setup for duplication
      const dup = new EstimateRow();
      dup.id = '2';
      dup.name = component.duplicatingEstimate.name;
      component.estimates.push(dup);

      const payload = new MEPEstimateCustomPayload();

      payload.jobEstimate.jobSize = 10000;
      payload.jobEstimate.jobUnit = 'sqft';
      payload.wbs.attributeWbsTypeIds = [estWt.id];
      payload.wbs.alternateWbsTypeIds = [estWt.id];

      dup.customPayload = component.estimates[0].customPayload = payload.toString();
    });
  });
  describe('closeImportModal', () => {
    it('should import estimate', () => {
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

      spyOnProperty(TestBed.inject(ActivatedRoute), 'params').and.returnValue(of({ projectId: '1' }) as any);

      const projectSvc = TestBed.inject(ProjectService);
      const spy1 = spyOn(projectSvc, 'getConfigAndProjects').and.returnValue(
        of({ item1: { isDisabled: false }, item2: [p1, p2] }) as any
      );

      const estimateSvc = TestBed.inject(EstimatesFacade);
      const spy2 = spyOnProperty(estimateSvc, 'allEstimates$').and.returnValue(
        of([{ id: '1', name: 'Estimate 1', projectId: p1.id } as MEPEstimateDto]) as any
      );

      component.ngOnInit();
      component.projectId = p2.id;

      expect(spy1).toHaveBeenCalled();
      expect(spy2).toHaveBeenCalled();

      component.showImportModal();
      component.importData.sourceEstimate = component.estimates[0];
      component.importData.clearQuantities = component.importData.includeWbses = false;
      component.closeImportModal(true);
      component.closeImportModal(false);
    });
  });
  describe('general', () => {
    it('should navigate correctly with navigateToCreate & navigateToEstimate', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');
      const facadeStub = TestBed.inject(EstimatesFacade);
      const selectEstimateSpy = spyOn(facadeStub, 'selectEstimate');
      component.navigateToCreate();
      expect(routerSpy).toHaveBeenCalled();

      component.navigateToEstimate('123');
      expect(routerSpy).toHaveBeenCalled();
      expect(selectEstimateSpy).toHaveBeenCalled();
      spyOnProperty(router, 'url', 'get').and.returnValue('/projects/1213' as any);
      component.navigateToEstimate('123');
    });
  });
  describe('onKeyUpEstimate', () => {
    it('should navigate correctly with onKeyUpEstimate', () => {
      component.onKeyUpEstimate({ key: KeyboardEventKey.Escape } as KeyboardEvent, '123');
      fixture.detectChanges();

      const spy = spyOn(component, 'navigateToEstimate');
      component.onKeyUpEstimate({ key: KeyboardEventKey.Space } as KeyboardEvent, '123');
      expect(spy).toHaveBeenCalled();

      component.onKeyUpEstimate({ key: KeyboardEventKey.Enter } as KeyboardEvent, '123');
      expect(spy).toHaveBeenCalled();
    });
  });
  describe('updateProjectUIOperation', () => {
    it('should updateProjectUIOperation on projects estimate page with getDetails success', () => {
      let projectDetails = { item1: { isDisabled: false }, item2: [component.projects[0], component.projects[1]]};
      const projectSvc = TestBed.inject(ProjectService);
      const spyGetDetails = spyOn(projectSvc, 'getDetails').and.returnValue(of(projectDetails) as any);
      const spyBreadcrumbs = spyOn(component, 'setProjectBreadcrumbs');
      const spySnackbar = spyOn(component, 'showSnackbar');

      createEstimateRows();
      createProjects();

      component.projectId = undefined;
      component.updateProjectUIOperation(false);
      expect(spyGetDetails).toHaveBeenCalledTimes(0);

      component.projectId = component.projects[0].id;
      component.updateProjectUIOperation(true);
      expect(spyGetDetails).toHaveBeenCalledTimes(0);

      component.projectId = component.projects[0].id;
      component.updateProjectUIOperation(false);
      expect(spyGetDetails).toHaveBeenCalledTimes(1);
      expect(spyBreadcrumbs).toHaveBeenCalledTimes(1);
      expect(spySnackbar).toHaveBeenCalledTimes(0);
    });
    it('should updateProjectUIOperation on projects estimate page with getDetails return undefined', () => {
      let projectDetails = undefined;
      const projectSvc = TestBed.inject(ProjectService);
      const spyGetDetails = spyOn(projectSvc, 'getDetails').and.returnValue(of(projectDetails) as any);
      const spyBreadcrumbs = spyOn(component, 'setProjectBreadcrumbs');
      const spySnackbar = spyOn(component, 'showSnackbar');

      createEstimateRows();
      createProjects();

      component.projectId = component.projects[0].id;
      component.updateProjectUIOperation(false);
      expect(spyGetDetails).toHaveBeenCalledTimes(1);
      expect(spyBreadcrumbs).toHaveBeenCalledTimes(0);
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
    it('should canMoveEstimate', () => {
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
    it('can move estimate', () => {
      createEstimateRows();
      component.projects = [new ProjectDto(), new ProjectDto()];
      component.projects[0].name = "test project 1";
      component.projects[1].name = "test project 2";
      component.importData = new ImportEstimateData();
      component.moveEstimateOperation(component.estimates[0].id, false);
      //fixture.detectChanges();
      expect(component.importData.isImport).toBeFalsy();
      component.closeImportModal(false);

      const estimateUpdateSpy = spyOn(component, 'estimateUpdated');
      component.moveEstimateOperation(component.estimates[0].id, false);
      fixture.detectChanges();
      component.closeImportModal(true);
      expect(estimateUpdateSpy).toHaveBeenCalled();
      expect(component.isEstimateRestore).toBe(false);
    });
    it('should showNowhereToMoveToModal', () => {
      const spy = spyOn(component, "showNowhereToMoveToModal").and.callThrough();
      createEstimateRows();
      component.moveEstimateOperation(component.estimates[0].id, true);
      expect(spy).toHaveBeenCalled();
    });
  });
  describe('estimateUpdated', () => {
    it('can update moved estimate', () => {
      const dto = new EstimateRow();
      dto.id = '1';
      dto.name = 'Test Estimate';
      component.init([dto]);
      component.isEstimateRestore = true;

      // else paths
      component.estimateUpdated(dto);
      dto.projectId = '2';
      component.estimateUpdated(dto);

      const project = new ProjectDto();
      project.id = dto.projectId;
      project.name = 'Test Project';
      component.projects = [project];

      component.estimateUpdated(dto);
      expect(dto.projectName).toBe(project.name);
      expect(component.isEstimateRestore).toBe(false);

      //if part for duplicate estimatedata
      component.moreClicked(component.estimates[0].id, MoreKeys.Duplicate);
      //component.confirmOk({});
      component.closeDuplicateModal(true);

      dto.name = component.duplicatingEstimate.name
      component.duplicatingEstimate.sourceEstimate.projectId = '2'
      component.duplicateEstimateFromData('4');
      expect(dto.projectName).toBe(project.name);
    });
  });
  describe('closeAlert', () => {
    it('should close alert', () => {
      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');
      component.isNotFound = true;
      component.closeAlert();
      expect(routerSpy).toHaveBeenCalled();
      expect(component.isNotFound).toBeFalsy();
    });
  });
  describe('performWbsHierarchiesRequiredOperation', () => {
    it('should performWbsHierarchiesRequiredOperation irrelevant command', () => {
      const spy = spyOn(component, 'deleteEstimateOperation');
      const operation = { commandKey: MoreKeys.Pin, estimateId: "1" };

      component.performWbsHierarchiesRequiredOperation(operation, []);

      expect(spy).not.toHaveBeenCalled();
    });
    it('should performWbsHierarchiesRequiredOperation delete', () => {
      const spy = spyOn(component, 'deleteEstimateOperation');
      const operation = { commandKey: MoreKeys.Delete, estimateId: "1" };

      component.performWbsHierarchiesRequiredOperation(operation, []);
      expect(spy).toHaveBeenCalled();
    });
    it('should performWbsHierarchiesRequiredOperation edit', () => {
      const spy = spyOn(component, 'navigateToEstimateOperation');
      const operation = { commandKey: MoreKeys.Edit, estimateId: "1" };

      component.performWbsHierarchiesRequiredOperation(operation, []);
      expect(spy).toHaveBeenCalled();
    });
    it('should performWbsHierarchiesRequiredOperation create', () => {
      const spy = spyOn(component, 'navigateToCreateOperation');
      const operation = { commandKey: EstimatesComponent.createKey, estimateId: "1" };

      component.performWbsHierarchiesRequiredOperation(operation, []);
      expect(spy).toHaveBeenCalled();
    });
  });
  describe('deleteEstimate', () => {
    it('should deleteEstimate', () => {
      createEstimateRows();
      const spy = spyOn(component.wbsHierarchiesRequiredOperation$, 'next');
      component.deleteEstimate(component.estimates[0].id);
      expect(spy).toHaveBeenCalled();
    });
  });
  describe('resortedRows', () => {
    it('should resortedRows', () => {
      createEstimateRows();
      component.columnHeadersLogic.rows = [...component.estimates];
      component.displayedEstimates = [];
      component.resortedRows();
      expect(component.displayedEstimates.length).toBe(component.columnHeadersLogic.rows.length);
    });
  });
  describe('onSearchGo', () => {
    it('should onSearchGo', () => {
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
    it('should onSearchClear', () => {
      component.estimates = [createEstimateRow('1', 'Concrete Estimate 0'), createEstimateRow('1', 'Roof Estimate 1'), createEstimateRow('2', ' roofestimate2')];
      component.displayedEstimates = [];
      component.onSearchClear();
      expect(component.displayedEstimates.length).toBe(component.estimates.length);
    });
  });
  describe('onSearchSettingsChanged', () => {
    it('should onSearchSettingsChanged', () => {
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
    it('should loadUserAppDataForSearch', () => {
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
});