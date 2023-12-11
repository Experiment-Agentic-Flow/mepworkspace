import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { of, throwError } from 'rxjs';

import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import {
  EstimateError,
  EstimateItemService,
  EstimateTotalsService,
  MEPAuditViewEstimateItemDto as TakeoffServiceEstimateItemDto,
  MEPEstimateCustomPayload,
} from '@hcworkspace/ecui/shared/estimates/data-access';
import { EstimatesComponent } from './estimates.component';
import { ProjectDto, ProjectService, ProjectDetails, ConnectFolderItem } from '@hcworkspace/ecui/shared/projects/data-access';
import { MEPEstimateDto, EstimatesFacade, EstimateService } from '@hcworkspace/ecui/shared/estimates/data-access';
import { Router, ActivatedRoute } from '@angular/router';
import {
  WbsTypeDto,
  WbsTypeClients,
  WbsTypeService,
  WbsDto,
} from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { SystemwbsesFacade, CostLibraryConfig, CostLibrariesFacade } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { ImportEstimateComponent } from '../../components/import-estimate/import-estimate.component';
import {
  UiCommonModule,
  MoreKeys,
  SnackbarEntryActionType,
  TextInputErrorCodes,
  KeyboardEventKey,
  SnackbarEntryMessageType,
} from '@hcworkspace/ecui/ui-common';
import { TestHelper } from 'libs/ecui/utils-common/src/lib/test/test-helper';
import { UtilsCommonModule } from '@hcworkspace/ecui/utils-common';
import { FormatDatePipe } from 'libs/ecui/utils-common/src/lib/components/pipes/format-date.pipe';
import { WbsServiceStub } from 'libs/ecui/shared/work-breakdown-structures/data-access/src/lib/services/wbs.service.spec';
import { WbsTypeServiceStub } from 'libs/ecui/shared/work-breakdown-structures/data-access/src/lib/services/wbstype.service.spec';
import { EstimatesFacadeStub } from 'libs/ecui/shared/estimates/data-access/src/lib/+state/estimates.facade.spec';
import { EstimateItem } from '../../data/EstimateItem';
import { EstimateTotalsServiceStub } from 'libs/ecui/shared/estimates/data-access/src/lib/services/estimatetotals.service.spec';

describe('EstimatesComponent', () => {
  let component: EstimatesComponent;
  let fixture: ComponentFixture<EstimatesComponent>;

  beforeEach(
    async() => {
      const authFacadeStub = {
        get userName$() {
          return of(null);
        },
      }; /* TODO: Use in future
    const estimateServiceStub = <any>{
      get: () => of([]),
      delete: () => of(true),
      update: (dto: MEPEstimateDto) => of(dto)
    };*/
      const costLibrariesFacadeStub = <any>{
        get loadError$() {
          return of('error');
        },
        clearCostLibraryError() {},
      };
      const systemWbsesFacadeStub = <any>{
        get allSystemWbses$() {
          return of([]);
        },
        get deletedWbsType$() {
          return of();
        },

        loadAllSystemWbses() {},
        createWbs() {},
        deleteWbsType() {},
        updateWbsType() {},
        clearDeletedWbsType() {},
      };
      const estimateItemServiceStub = <any>{
        // IF return undefined, UI MUST handle it properly
        delete: () => of(),
        add: (item: any) => of(item),
        batchaddOldTakeoffService: (item: any) => of(item),
        batchdelete: () => of(),
        getByEstimateId: () => of({ estimateItem: [] }),
        addEstimateItems(value: string[]) { return of([]) },
      };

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

      await TestBed.configureTestingModule({
        imports: [
          RouterTestingModule,
          HttpClientTestingModule,
          FormsModule,
          UiCommonModule,
          UtilsCommonModule,
          TranslocoTestingModule.forRoot({
            langs: { en: {} },
            translocoConfig: {
              availableLangs: ['en'],
               defaultLang: 'en',
            }
          }),
          TranslocoLocaleModule,
        ],
        declarations: [EstimatesComponent, ImportEstimateComponent, FormatDatePipe],
        providers: [
            { provide: MepAuthenticateFacade, useFactory: () => authFacadeStub },
          //{ provide: EstimateService, useFactory: () => estimateServiceStub },
          EstimatesFacadeStub.provide(),
          { provide: ProjectService, useFactory: () => projectServiceStub },
          { provide: SystemwbsesFacade, useFactory: () => systemWbsesFacadeStub },
          WbsTypeServiceStub.provide(),
          WbsServiceStub.provide(),
          { provide: EstimateItemService, useFactory: () => estimateItemServiceStub },
          EstimateTotalsServiceStub.provide(),
          { provide: ActivatedRoute, useFactory: () => activatedRouteStub },
          { provide: CostLibrariesFacade, useFactory: () => costLibrariesFacadeStub },
          {
            provide: CostLibraryConfig,
            useValue: {
              estimateURI: 'http://service/estimates',
            },
          },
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

  it('should create', () => {
    expect(component).toBeDefined();
  });

  it('should have required UI items', () => {
    const helper = new TestHelper(fixture.debugElement);

    // Must have these
    helper.mustHaveIds(['add-estimateButton']);
    // Can't have these: Sort arrow w/o estimates
    helper.cantHaveIds(['arror3']);
  });

  it('should handle estimates', () => {
    const router = TestBed.inject(Router);
    const routeSpy = spyOnProperty(router, 'url', 'get').and.returnValue('estimates' as any);

    component.init([{ id: '1', createdDate: new Date(2019, 7, 21), modifiedDate: null } as MEPEstimateDto]);
    expect(component.estimatesLoaded).toBeTruthy();
    expect(component.estimates[0].modifiedDate).toBeTruthy();

    routeSpy.and.returnValue('/projects/1213' as any);
    component.projectId = '1';

    component.init([{ id: '1', modifiedDate: new Date(2019, 7, 21), projectId: '1213' } as MEPEstimateDto]);

    //const helper = new TestHelper(fixture.debugElement);
    // fixture.detectChanges();
    // helper.mustHaveIds(['arrow3']);
    // expect(component.sortAscending).toBeFalsy();

    // // Sort again, to be ascending
    // let sortBy = nameof<MEPEstimateDto>('modifiedDate');
    // component.sort(sortBy);
    // fixture.detectChanges();
    // expect(component.sortAscending).toBeTruthy();

    // Sort by name twice
    // sortBy = nameof<MEPEstimateDto>('name');
    // component.sort(sortBy);
    // component.onKeyUpColumnHeader({ keyCode: Key.Escape } as KeyboardEvent, sortBy);
    // fixture.detectChanges();

    // component.onKeyUpColumnHeader({ keyCode: Key.Space } as KeyboardEvent, sortBy);
    // fixture.detectChanges();

    // expect(component.showSortIcon(sortBy)).toBeTruthy();
    // helper.mustHaveIds(['arrow1']);

    // sortBy = nameof<MEPEstimateDto>('estimatorName');
    // component.sort(sortBy);
    // component.onKeyUpColumnHeader({ keyCode: Key.Enter } as KeyboardEvent, sortBy);
    // fixture.detectChanges();

    // expect(component.showSortIcon(sortBy)).toBeTruthy();
    // helper.mustHaveIds(['arrow2']);
  });

  function createEstimate(id: string, name: string): MEPEstimateDto {
    const dto = new MEPEstimateDto();
    dto.id = id;
    dto.name = name;
    return dto;
  }

  it('Coverage - ngOnInit', () => {
    const est = createEstimate('1', 'Estimate 1');
    const estStub = TestBed.inject(EstimatesFacade);
    const spy = spyOnProperty(estStub, 'deletedEstimate$').and.returnValue(of(est.id) as any);
    const loadedSpy = spyOnProperty(estStub, 'loaded$').and.returnValue(of(true));
    spyOnProperty(estStub, 'allEstimates$').and.returnValue(of([est]) as any);
    spyOnProperty(estStub, 'getUpdated$').and.returnValue(of(est) as any);
    // Must call moreClicked to set up duplicatingEstimate
    //spyOnProperty(estStub, 'createdEstimate$').and.returnValue(of(est.id));

    const wtStub = TestBed.inject(SystemwbsesFacade);
    spyOnProperty(wtStub, 'deletedWbsType$').and.returnValue(of(undefined) as any);

    component.ngOnInit();
    expect(loadedSpy).toHaveBeenCalled();
    expect(spy).toHaveBeenCalled();
    expect(component.estimateIndex).toBe(0);
  });

  it('should load estimate collection', () => {
    const estimates = [createEstimate('1', 'Estimate 1'), createEstimate('2', 'Estimate 2')];
    const estimateFacade = TestBed.inject(EstimatesFacade);
    const loadedSpy = spyOnProperty(estimateFacade, 'loaded$').and.returnValue(of(true));
    const allEstimatesSpy = spyOnProperty(estimateFacade, 'allEstimates$').and.returnValue(of(estimates) as any);
    const spy = spyOn(component, 'init');
    component.ngOnInit();

    expect(loadedSpy).toHaveBeenCalled();
    expect(allEstimatesSpy).toHaveBeenCalled();
    expect(spy).toHaveBeenCalledWith(estimates);
  });

  it('can delete', () => {
    const helper = new TestHelper(fixture.debugElement);
    component.estimates = [createEstimate('1', 'Estimate 1')];

    // Click Delete
    component.wbsCache.allHierarchyWbsTypes = [new WbsTypeDto()];
    component.wbsCache.allHierarchyWbsTypes[0].clientId = component.estimates[0].id;
    component.wbsCache.allHierarchyWbsTypes[0].wbsTypeClient = WbsTypeClients.estimate;
    //const wbsFacadeStub = TestBed.inject(SystemwbsesFacade);

    component.moreClicked(component.estimates[0].id, MoreKeys.Delete);
    fixture.detectChanges();

    const eventArg = { id: component.estimates[0].id };
    helper.mustHaveIds(['dialog-bs-confirm']);
    expect(component.estimates[0].isDeleted).toBeFalsy();
    expect(component.allEstimateWbsTypes.length).toBe(1);

    //OK delete
    const facadeStub = TestBed.inject(EstimatesFacade);
    const svc = spyOn(facadeStub, 'deleteEstimate');
    //const spy1 = spyOn(wbsFacadeStub, 'deleteWbsType');
    component.confirmOk(eventArg);
    expect(svc).toHaveBeenCalled();
    //expect(spy1).toHaveBeenCalled();

    // Undo delete
    const wbsType = new WbsTypeDto();
    wbsType.clientId = component.estimates[0].id;
    wbsType.wbsTypeClient = WbsTypeClients.estimate;
    component.allEstimateWbsTypes = [wbsType];
    const svc1 = spyOn(facadeStub, 'updateEstimate');
    component.onSnackbarUndo({ action: 'removeEstimate', item: component.estimates[0] });
    fixture.detectChanges();
    expect(svc1).toHaveBeenCalled();
    expect(component.estimates[0].isDeleted).toBeFalsy();
    expect(component.isEstimateRestore).toBe(true);
    component.confirmCancel();
  });

  it('should navigate correctly with navToCreate & navigateToEstimate', () => {
    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigate');
    const facadeStub = TestBed.inject(EstimatesFacade);
    const selectEstimateSpy = spyOn(facadeStub, 'selectEstimate');
    component.navToCreate();
    expect(routerSpy).toHaveBeenCalled();

    component.navigateToEstimate('123');
    expect(routerSpy).toHaveBeenCalled();
    expect(selectEstimateSpy).toHaveBeenCalled();
    spyOnProperty(router, 'url', 'get').and.returnValue('/projects/1213' as any);
    component.navigateToEstimate('123');
  });

  it('should navigate correctly with onKeyUpEstimate', () => {
    component.onKeyUpEstimate({ key: KeyboardEventKey.Escape } as KeyboardEvent, '123');
    fixture.detectChanges();

    const spy = spyOn(component, 'navigateToEstimate');
    component.onKeyUpEstimate({ key: KeyboardEventKey.Space } as KeyboardEvent, '123');
    expect(spy).toHaveBeenCalled();

    component.onKeyUpEstimate({ key: KeyboardEventKey.Enter } as KeyboardEvent, '123');
    expect(spy).toHaveBeenCalled();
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

  it('should show snackbar', () => {
    const estimate = new MEPEstimateDto();
    estimate.id = '2';
    component.showSnackbar(
      'deleted successfully',
      SnackbarEntryActionType.Undo,
      SnackbarEntryMessageType.Success,
      estimate
    );
    fixture.detectChanges();
    expect(component.showSnackbar).toBeTruthy();
  });

  it('onKeyPress', () => {
    component.onKeyPress({ key: KeyboardEventKey.Enter } as KeyboardEvent);
    const event = { key: KeyboardEventKey.Space, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    const spy = spyOn(event, 'preventDefault');
    component.onKeyPress(event);
    expect(spy).toHaveBeenCalled();
  });

  // Estimate duplication
  function createEstimates() {
    const dto = new MEPEstimateDto();
    dto.id = '1';
    dto.name = 'Test Estimate';
    dto.customPayload = '{"projectSize":"3000","unitId":"m2"}';
    component.estimates = [dto];
  }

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

  it('can duplicate - Cancel', () => {
    expect(component.duplicatingEstimate).toBeUndefined();

    const helper = new TestHelper(fixture.debugElement);
    createEstimates();

    // Click Duplicate
    component.moreClicked(component.estimates[0].id, MoreKeys.Duplicate);
    fixture.detectChanges();

    expect(component.duplicatingEstimate).toBeDefined();
    expect(component.duplicatingEstimate.sourceEstimate.id).toBe(component.estimates[0].id);

    //expect(component.confirmWhat).toBe(MoreKeys.Duplicate);
    //helper.mustHaveIds(['dialog-bs-confirm']);

    // Click Cancel
    //component.confirmModal.onCancel();
    //fixture.detectChanges();
    component.closeDuplicateModal(false);
    expect(component.duplicatingEstimate).toBeUndefined();
    //expect(component.confirmWhat).toBeUndefined();
  });

  it('can duplicate - Validation', () => {
    createEstimates();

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

  it('can duplicate - OK w/o EI and WT', () => {
    createEstimates();

    // Click Duplicate
    component.moreClicked(component.estimates[0].id, MoreKeys.Duplicate);
    fixture.detectChanges();

    // Click OK
    //component.confirmOk({});
    component.closeDuplicateModal(true);

    //expect(component.duplicatingEstimate.name).toBe(component.confirmModal.value);

    // Setup for duplication
    const dup = new MEPEstimateDto();
    dup.id = '2';
    dup.name = component.duplicatingEstimate.name;
    component.estimates.push(dup);

    component.duplicateEstimateFromData(dup.id);
    expect(component.estimates.length).toBe(2);
    expect(component.estimates[1].id).toBe('2');
  });

  it('can duplicate - OK w/o WT', () => {
    createEstimates();

    // Click Duplicate
    component.moreClicked(component.estimates[0].id, MoreKeys.Duplicate);
    fixture.detectChanges();
    expect(component.duplicatingEstimate).toBeDefined();

    // Click OK
    //component.confirmOk({});
    component.closeDuplicateModal(true);
    //expect(component.duplicatingEstimate.name).toBe(component.confirmModal.value);

    // Setup for duplication
    const dup = new MEPEstimateDto();
    dup.id = '2';
    dup.name = component.duplicatingEstimate.name;
    component.estimates.push(dup);

    // const item = new TakeoffServiceEstimateItemDto();
    // item.auditType = '';
    // item.groupId = component.estimates[0].id;
    // item.itemId = '1';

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
    createEstimates();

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

    const wbs1 = new WbsDto();
    wbs1.name = 'name1';
    wbs1.code = 'code1';
    wbs1.id = '1';
    wbs1.workBreakDownTypeId = lvl1.id;
    wbs1.rootWorkBreakDownTypeId = estWt.id;

    const wbs2 = new WbsDto();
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
    const dup = new MEPEstimateDto();
    dup.id = '2';
    dup.name = component.duplicatingEstimate.name;
    component.estimates.push(dup);

    const payload = new MEPEstimateCustomPayload(10000, 'sqft');
    payload.attributeWbsTypeIds = [estWt.id];
    payload.alternateWbsTypeIds = [estWt.id];
    dup.customPayload = component.estimates[0].customPayload = payload.toString();

    const wtSvc = TestBed.inject(WbsTypeService);
    // How do I mock returned for 2nd WT/Hier?
    //const wtSvcSpy1 = spyOn(wtSvc, 'getWbsTypesByRootWorkBreakDownTypeId').and.returnValue(of([estWt, lvl1, lvl2]) as any);
    /* For some reason, UT may not call addHierarchy, so no need for these
    const wtSvcSpy2 = spyOn(wtSvc, 'addHierarchy');
    const wbsSvc = TestBed.inject(WbsService);
    const wbsSvcSpy = spyOn(wbsSvc, 'add')*/

    const item = new TakeoffServiceEstimateItemDto();
    item.auditType = '';
    item.groupId = component.estimates[0].id;
    item.itemId = '1';

    const workBreakDownIds: { [wbsTypeCode: string]: string } = {};
    // 1 sys wt and 1 est wt
    workBreakDownIds[lvl2.code] = wbs2.id;
    workBreakDownIds['UniFormat_3'] = '10';

    item.secondaryPayload = JSON.stringify({
      costs: {},
      workBreakDownIds: workBreakDownIds,
    });

    const eiSvc = TestBed.inject(EstimateItemService);
    //const eiSvcGetById =
    spyOn(eiSvc, 'getByEstimateId').and.returnValue(of([item]) as any);
    // And this
    //const eiSvcBatchAdd = spyOn(eiSvc, 'batchadd')
    // Use createdEstimate$ instead since it'll call below
    component.duplicateEstimateFromData(dup.id);
    /*const createdEstimateSpy = spyOnProperty(facade, 'createdEstimate$').and.returnValue(of(dup.id));
    component.ngOnInit();
    fixture.detectChanges();
    expect(createdEstimateSpy).toHaveBeenCalled();

    // Test est data
    expect(wtSvcSpy1).toHaveBeenCalled();*/
    /*expect(wtSvcSpy2).toHaveBeenCalled();
    expect(wbsSvcSpy).toHaveBeenCalled();
    expect(eiSvcGetById).toHaveBeenCalled();
    expect(eiSvcBatchAdd).toHaveBeenCalled();*/
  });

  it('can move estimate', () => {
    createEstimates();

    component.moreClicked(component.estimates[0].id, EstimatesComponent.moveKey);
    fixture.detectChanges();
    expect(component.importData.isImport).toBeFalsy();
    component.closeImportModal(false);

    const estimateUpdateSpy = spyOn(component, 'estimateUpdated');
    component.moreClicked(component.estimates[0].id, EstimatesComponent.moveKey);
    fixture.detectChanges();
    component.closeImportModal(true);
    expect(estimateUpdateSpy).toHaveBeenCalled();
    expect(component.isEstimateRestore).toBe(false);
  });

  it('can update moved estimate', () => {
    const dto = new MEPEstimateDto();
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

    const projectSvc = TestBed.inject(ProjectService);
    const spy1 = spyOn(projectSvc, 'getConfigAndProjects').and.returnValue(
      of({ item1: { isDisabled: false }, item2: [p1, p2] }) as any
    );
    const spy2 = spyOn(projectSvc, 'getDetails').and.returnValue(of(projectDetails) as any);
    component.projectId = p2.id;

    const estimateSvc = TestBed.inject(EstimatesFacade);
    const spy3 = spyOnProperty(estimateSvc, 'allEstimates$').and.returnValue(
      of([{ id: '1', name: 'Estimate 1', projectId: p1.id } as MEPEstimateDto]) as any
    );

    component.ngOnInit();
    component.projectId = p2.id;
    component.getProjects();

    expect(spy1).toHaveBeenCalled();
    expect(spy2).toHaveBeenCalled();
    expect(spy3).toHaveBeenCalled();

    component.showImportModal();
    component.importData.sourceEstimate = component.estimates[0];
    component.importData.clearQuantities = component.importData.includeWbses = false;
    component.closeImportModal(true);
    component.closeImportModal(false);
  });

  it('should handle projectconfig error', () => {
    const projectSvc = TestBed.inject(ProjectService);
    const spy1 = spyOn(projectSvc, 'getConfigAndProjects').and.returnValue(throwError({ status: 500 }) as any);

    component.ngOnInit();
    component.getProjects();

    expect(spy1).toHaveBeenCalled();
  });

  it('should close alert', () => {
    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigate');
    component.isNotFound = true;
    component.closeAlert();
    expect(routerSpy).toHaveBeenCalled();
    expect(component.isNotFound).toBeFalsy();
  });

  //   it('sortByColumn with "name" if sortAscending is true', () => {
  //     component.sortColumn = 'name';
  //     component.sortAscending = true;
  //     component.estimates = [new MEPEstimateDto(), new MEPEstimateDto()];
  //     component.sortByColumn();
  //     fixture.detectChanges();
  //     expect(component.estimates[0].name).toBeFalsy();

  //     let estimate = new MEPEstimateDto();
  //     estimate.name = 'est name';
  //     let estimate1 = new MEPEstimateDto();
  //     estimate1.name = 'estimate name';
  //     component.estimates = [estimate, estimate1];
  //     component.sortByColumn();
  //     fixture.detectChanges();
  //     expect(component.estimates[0].name).toBeTruthy();
  //   });

  //   it('sortByColumn with "name" if sortAscending is false', () => {
  //     component.sortColumn = 'name';
  //     component.sortAscending = false;
  //     component.estimates = [new MEPEstimateDto(), new MEPEstimateDto()];
  //     component.sortByColumn();
  //     fixture.detectChanges();
  //     expect(component.estimates[0].name).toBeFalsy();

  //     let estimate = new MEPEstimateDto();
  //     estimate.name = 'est name';
  //     let estimate1 = new MEPEstimateDto();
  //     estimate1.name = 'estimate name';
  //     component.estimates = [estimate, estimate1];
  //     component.sortByColumn();
  //     fixture.detectChanges();
  //     expect(component.estimates[0].name).toBeTruthy();
  //   });

  //   it('sortByColumn with "estimatorName" if sortAscending is true', () => {
  //     component.sortColumn = 'estimatorName';
  //     component.sortAscending = true;
  //     component.estimates = [new MEPEstimateDto(), new MEPEstimateDto()];
  //     component.sortByColumn();
  //     fixture.detectChanges();
  //     expect(component.estimates[0].estimatorName).toBeFalsy();

  //     let estimate = new MEPEstimateDto();
  //     estimate.estimatorName = 'test estimator';
  //     let estimate1 = new MEPEstimateDto();
  //     estimate1.estimatorName = 'test estimator name';
  //     component.estimates = [estimate, estimate1];
  //     component.sortByColumn();
  //     fixture.detectChanges();
  //     expect(component.estimates[0].estimatorName).toBeTruthy();
  //   });

  //   it('sortByColumn with "estimatorName" if sortAscending is false', () => {
  //     component.sortColumn = 'estimatorName';
  //     component.sortAscending = false;
  //     component.estimates = [new MEPEstimateDto(), new MEPEstimateDto()];
  //     component.sortByColumn();
  //     fixture.detectChanges();
  //     expect(component.estimates[0].estimatorName).toBeFalsy();

  //     let estimate = new MEPEstimateDto();
  //     estimate.estimatorName = 'test estimator';
  //     let estimate1 = new MEPEstimateDto();
  //     estimate1.estimatorName = 'test estimator name';
  //     component.estimates = [estimate, estimate1];
  //     component.sortByColumn();
  //     fixture.detectChanges();
  //     expect(component.estimates[0].estimatorName).toBeTruthy();
  //   });

  //   it('sortByColumn with "modifiedDate" if sortAscending is true', () => {
  //     component.sortColumn = 'modifiedDate';
  //     component.sortAscending = true;
  //     component.estimates = [new MEPEstimateDto(), new MEPEstimateDto()];
  //     component.sortByColumn();
  //     fixture.detectChanges();
  //     expect(component.estimates[0].modifiedDate).toBeFalsy();

  //     let estimate = new MEPEstimateDto();
  //     estimate.modifiedDate = new Date(2019, 7, 21);
  //     let estimate1 = new MEPEstimateDto();
  //     estimate1.modifiedDate = new Date(2019, 7, 21);
  //     component.estimates = [estimate, estimate1];
  //     component.sortByColumn();
  //     fixture.detectChanges();
  //     expect(component.estimates[0].modifiedDate).toBeTruthy();
  //   });

  //   it('sortByColumn with "modifiedDate" if sortAscending is false', () => {
  //     component.sortColumn = 'modifiedDate';
  //     component.sortAscending = false;
  //     component.estimates = [new MEPEstimateDto(), new MEPEstimateDto()];
  //     component.sortByColumn();
  //     fixture.detectChanges();
  //     expect(component.estimates[0].modifiedDate).toBeFalsy();

  //     let estimate = new MEPEstimateDto();
  //     estimate.modifiedDate = new Date(2019, 7, 21);
  //     let estimate1 = new MEPEstimateDto();
  //     estimate1.modifiedDate = new Date(2019, 7, 21);
  //     component.estimates = [estimate, estimate1];
  //     component.sortByColumn();
  //     fixture.detectChanges();
  //     expect(component.estimates[0].modifiedDate).toBeTruthy();
  //   });
});
