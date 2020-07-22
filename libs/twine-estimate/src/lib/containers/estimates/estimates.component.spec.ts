import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { RouterTestingModule } from '@angular/router/testing';
import { TwineCommonModule, SnackbarEntryActionType } from '@hcworkspace/twine-libraries';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { of } from 'rxjs';
import { Key } from '@grapecity/wijmo';

import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { TestHelper } from '../../../../../twine-libraries/src/test/TestHelper';
import { TwinePersistConfigService, SystemwbsesFacade, WbsTypeDto, WbsTypeClients } from '@hcworkspace/twine-persist';
import { EstimatesComponent } from './estimates.component';
import { EstimateService } from '@hcworkspace/twine-persist';
import { nameof } from '@hcworkspace/twine-libraries';
import { MEPEstimateDto, EstimatesFacade, EstimateError } from '@hcworkspace/twine-persist';
import { Router } from '@angular/router';

describe('EstimatesComponent', () => {
  let component: EstimatesComponent;
  let fixture: ComponentFixture<EstimatesComponent>;

  beforeEach(async(() => {
    const estimateServiceStub = <any>{
      get() {
        return of([]);
      },
      delete(id: string) {
        return of(true);
      },
      update(dto: MEPEstimateDto) {
        return of(dto);
      }
    };

    const estimatesFacadeStub = <any>{
      get allEstimates$() {
        return of([]);
      },
      get deletedEstimate$() {
        return of([]);
      },
      get error$() {
        return of(null);
      },

      loadAll() {},
      deleteEstimate() {},
      updateEstimate() {},
      clearEstimatesState() {},
      clearDeletedEstimate() {}
    };
    const systemWbsesFacadeStub = <any>{
      get allSystemWbses$() {
        return of([]);
      },
      get deletedWbsType$() {
        return of([]);
      },

      deleteWbsType() {},
      updateWbsType() {},
      clearDeletedWbsType() {}
    };

    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        HttpClientTestingModule,
        FormsModule,
        MatIconModule,
        TwineCommonModule,
        TranslocoTestingModule,
        TranslocoLocaleModule.init()
      ],
      declarations: [EstimatesComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: EstimateService, useFactory: () => estimateServiceStub },
        { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub },
        { provide: SystemwbsesFacade, useFactory: () => systemWbsesFacadeStub },
        {
          provide: TwinePersistConfigService,
          useValue: {
            estimateURI: 'https://dev-services.trimbleplatform.ninja/estimates/estimate'
          }
        }
      ]
    });
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EstimatesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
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
    component.init([
      {
        name: 'Estimate 1',
        estimatorName: 'Joe Estimator',
        createdDate: new Date(2019, 7, 21),
        modifiedDate: new Date(2019, 7, 21)
      } as MEPEstimateDto
    ]);
    fixture.detectChanges();

    const helper = new TestHelper(fixture.debugElement);
    component.init([
      { name: 'Estimate 1', estimatorName: 'Joe Estimator', createdDate: new Date(2019, 7, 21) } as MEPEstimateDto
    ]);

    fixture.detectChanges();
    helper.mustHaveIds(['arrow3']);
    expect(component.sortAscending).toBeFalsy();

    // Sort again, to be ascending
    let sortBy = nameof<MEPEstimateDto>('modifiedDate');
    component.sort(sortBy);
    fixture.detectChanges();
    expect(component.sortAscending).toBeTruthy();

    // Sort by name twice
    sortBy = nameof<MEPEstimateDto>('name');
    component.sort(sortBy);
    component.onKeyUpColumnHeader({ keyCode: Key.Escape } as KeyboardEvent, sortBy);
    fixture.detectChanges();

    component.onKeyUpColumnHeader({ keyCode: Key.Space } as KeyboardEvent, sortBy);
    fixture.detectChanges();

    expect(component.showSortIcon(sortBy)).toBeTruthy();
    helper.mustHaveIds(['arrow1']);

    sortBy = nameof<MEPEstimateDto>('estimatorName');
    component.sort(sortBy);
    component.onKeyUpColumnHeader({ keyCode: Key.Enter } as KeyboardEvent, sortBy);
    fixture.detectChanges();

    expect(component.showSortIcon(sortBy)).toBeTruthy();
    helper.mustHaveIds(['arrow2']);
  });

  it('can delete', () => {
    const helper = new TestHelper(fixture.debugElement);
    component.estimates = [
      {
        id: '1',
        name: 'Estimate 1',
        estimatorName: 'Joe Estimator',
        modifiedDate: new Date(2019, 7, 21),
        isDeleted: false
      } as MEPEstimateDto
    ];

    // Click Delete
    let wbsDto = [new WbsTypeDto()];
    wbsDto[0].clientId = '1';
    wbsDto[0].wbsTypeClient = WbsTypeClients.estimate;
    const wbsFacadeStub = TestBed.get(SystemwbsesFacade);
    let spy = spyOnProperty(wbsFacadeStub, 'allSystemWbses$').and.returnValue(of(wbsDto));
    component.moreClicked(component.estimates[0].id);
    fixture.detectChanges();
    helper.mustHaveIds(['dialog-bs-confirm']);
    expect(component.idRemoving).toBe(component.estimates[0].id);
    expect(component.estimates[0].isDeleted).toBeFalsy();
    expect(spy).toHaveBeenCalled();
    expect(component.allEstimateWbsTypes.length).toBe(1);

    //OK delete
    component.allEstimateWbsTypes = wbsDto;
    const facadeStub = TestBed.get(EstimatesFacade);
    let svc = spyOn(facadeStub, 'deleteEstimate').and.returnValue(of(component.estimates[0].id));
    let spy1 = spyOn(wbsFacadeStub, 'deleteWbsType').and.returnValue(of(wbsDto[0]));
    component.confirmOk();
    component.removeEstimate();
    expect(svc).toHaveBeenCalled();
    expect(component.allEstimateWbsTypes.length).toBe(1);
    expect(spy1).toHaveBeenCalled();

    // Undo delete
    let wbsType = new WbsTypeDto();
    wbsType.clientId = component.estimates[0].id;
    wbsType.wbsTypeClient = WbsTypeClients.estimate;
    component.allEstimateWbsTypes = [wbsType];
    let svc1 = spyOn(facadeStub, 'updateEstimate').and.returnValue(of(component.estimates[0]));
    component.onSnackbarUndo({ action: 'removeEstimate', item: component.estimates[0] });
    fixture.detectChanges();
    expect(svc1).toHaveBeenCalled();
    expect(component.estimates[0].isDeleted).toBeFalsy();

    component.confirmCancel();
    expect(component.idRemoving).toBeUndefined();
  });

  it('should navigate correctly with navToCreate & navigateToEstimate', () => {
    const router = TestBed.get(Router);
    const routerSpy = spyOn(router, 'navigate');
    component.navToCreate();
    expect(routerSpy).toHaveBeenCalled();

    component.navigateToEstimate('123');
    expect(routerSpy).toHaveBeenCalled();
  });

  it('should navigate correctly with onKeyUpEstimate', () => {
    component.onKeyUpEstimate({ keyCode: Key.Escape } as KeyboardEvent, '123');
    fixture.detectChanges();

    const spy = spyOn(component, 'navigateToEstimate');
    component.onKeyUpEstimate({ keyCode: Key.Space } as KeyboardEvent, '123');
    expect(spy).toHaveBeenCalled();

    component.onKeyUpEstimate({ keyCode: Key.Enter } as KeyboardEvent, '123');
    expect(spy).toHaveBeenCalled();
  });

  it('error check with estimateFacade while loading', () => {
    const estimatesFacade = TestBed.get(EstimatesFacade);
    let estLoadError = new EstimateError('load', 'error');
    const spy1 = spyOnProperty(estimatesFacade, 'error$').and.returnValue(of(estLoadError));
    component.ngOnInit();
    expect(spy1).toHaveBeenCalled();
    fixture.detectChanges();
  });

  it('error check with estimateFacade while delete', () => {
    const estimatesFacade = TestBed.get(EstimatesFacade);
    let estDeleteError = new EstimateError('delete', 'error');
    const spy1 = spyOnProperty(estimatesFacade, 'error$').and.returnValue(of(estDeleteError));
    component.ngOnInit();
    expect(spy1).toHaveBeenCalled();
    fixture.detectChanges();
  });

  it('error check with estimateFacade while update', () => {
    const estimateFacade = TestBed.get(EstimatesFacade);
    let estUpdateError = new EstimateError('update', 'error');
    const spy2 = spyOnProperty(estimateFacade, 'error$').and.returnValue(of(estUpdateError));
    component.ngOnInit();
    expect(spy2).toHaveBeenCalled();
  });

  it('error check with estimateFacade', () => {
    const estimateFacade = TestBed.get(EstimatesFacade);
    let estUpdateError = new EstimateError('add', 'error');
    const spy2 = spyOnProperty(estimateFacade, 'error$').and.returnValue(of(estUpdateError));
    component.ngOnInit();
    expect(spy2).toHaveBeenCalled();
    fixture.detectChanges();
  });

  it('should show snackbar', () => {
    let estimate = new MEPEstimateDto();
    estimate.id = '2';
    component.showSnackbar('deleted successfully', SnackbarEntryActionType.Undo, estimate);
    fixture.detectChanges();
    expect(component.showSnackbar).toBeTruthy();
  });

  it('sortByColumn with "name" if sortAscending is true', () => {
    component.sortColumn = 'name';
    component.sortAscending = true;
    component.estimates = [new MEPEstimateDto(), new MEPEstimateDto()];
    component.sortByColumn();
    fixture.detectChanges();
    expect(component.estimates[0].name).toBeFalsy();

    let estimate = new MEPEstimateDto();
    estimate.name = 'est name';
    let estimate1 = new MEPEstimateDto();
    estimate1.name = 'estimate name';
    component.estimates = [estimate, estimate1];
    component.sortByColumn();
    fixture.detectChanges();
    expect(component.estimates[0].name).toBeTruthy();
  });

  it('sortByColumn with "name" if sortAscending is false', () => {
    component.sortColumn = 'name';
    component.sortAscending = false;
    component.estimates = [new MEPEstimateDto(), new MEPEstimateDto()];
    component.sortByColumn();
    fixture.detectChanges();
    expect(component.estimates[0].name).toBeFalsy();

    let estimate = new MEPEstimateDto();
    estimate.name = 'est name';
    let estimate1 = new MEPEstimateDto();
    estimate1.name = 'estimate name';
    component.estimates = [estimate, estimate1];
    component.sortByColumn();
    fixture.detectChanges();
    expect(component.estimates[0].name).toBeTruthy();
  });

  it('sortByColumn with "estimatorName" if sortAscending is true', () => {
    component.sortColumn = 'estimatorName';
    component.sortAscending = true;
    component.estimates = [new MEPEstimateDto(), new MEPEstimateDto()];
    component.sortByColumn();
    fixture.detectChanges();
    expect(component.estimates[0].estimatorName).toBeFalsy();

    let estimate = new MEPEstimateDto();
    estimate.estimatorName = 'test estimator';
    let estimate1 = new MEPEstimateDto();
    estimate1.estimatorName = 'test estimator name';
    component.estimates = [estimate, estimate1];
    component.sortByColumn();
    fixture.detectChanges();
    expect(component.estimates[0].estimatorName).toBeTruthy();
  });

  it('sortByColumn with "estimatorName" if sortAscending is false', () => {
    component.sortColumn = 'estimatorName';
    component.sortAscending = false;
    component.estimates = [new MEPEstimateDto(), new MEPEstimateDto()];
    component.sortByColumn();
    fixture.detectChanges();
    expect(component.estimates[0].estimatorName).toBeFalsy();

    let estimate = new MEPEstimateDto();
    estimate.estimatorName = 'test estimator';
    let estimate1 = new MEPEstimateDto();
    estimate1.estimatorName = 'test estimator name';
    component.estimates = [estimate, estimate1];
    component.sortByColumn();
    fixture.detectChanges();
    expect(component.estimates[0].estimatorName).toBeTruthy();
  });

  it('sortByColumn with "modifiedDate" if sortAscending is true', () => {
    component.sortColumn = 'modifiedDate';
    component.sortAscending = true;
    component.estimates = [new MEPEstimateDto(), new MEPEstimateDto()];
    component.sortByColumn();
    fixture.detectChanges();
    expect(component.estimates[0].modifiedDate).toBeFalsy();

    let estimate = new MEPEstimateDto();
    estimate.modifiedDate = new Date(2019, 7, 21);
    let estimate1 = new MEPEstimateDto();
    estimate1.modifiedDate = new Date(2019, 7, 21);
    component.estimates = [estimate, estimate1];
    component.sortByColumn();
    fixture.detectChanges();
    expect(component.estimates[0].modifiedDate).toBeTruthy();
  });

  it('sortByColumn with "modifiedDate" if sortAscending is false', () => {
    component.sortColumn = 'modifiedDate';
    component.sortAscending = false;
    component.estimates = [new MEPEstimateDto(), new MEPEstimateDto()];
    component.sortByColumn();
    fixture.detectChanges();
    expect(component.estimates[0].modifiedDate).toBeFalsy();

    let estimate = new MEPEstimateDto();
    estimate.modifiedDate = new Date(2019, 7, 21);
    let estimate1 = new MEPEstimateDto();
    estimate1.modifiedDate = new Date(2019, 7, 21);
    component.estimates = [estimate, estimate1];
    component.sortByColumn();
    fixture.detectChanges();
    expect(component.estimates[0].modifiedDate).toBeTruthy();
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
