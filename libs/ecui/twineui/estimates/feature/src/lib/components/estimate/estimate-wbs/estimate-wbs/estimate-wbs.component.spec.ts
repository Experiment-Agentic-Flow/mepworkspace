import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { EstimateWbsComponent } from './estimate-wbs.component';
import { of } from 'rxjs';
import { TRANSLOCO_CONFIG, TranslocoModule } from '@ngneat/transloco';
import { Store, StoreModule } from '@ngrx/store';
import { SystemwbsesFacade } from '@hcworkspace/ecui/cost-library/data-access';
import { RouterTestingModule } from '@angular/router/testing';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { Router } from '@angular/router';
import { EstimateService, MEPEstimateDto, EstimateItemService, EstimatesConfig, EstimateTotalsService } from '@hcworkspace/ecui/estimates/data-access';
import { UiCommonModule, SnackbarEntryActionType, SnackbarEntryMessageType, MoreKeys } from '@hcworkspace/ecui/ui-common';
import { KeyboardEventKey } from 'libs/ecui/ui-common/src/lib/components/common/keyboard';
import { Estimate, EstimateDataAccess, EstimateDataSource } from '@hcworkspace/ecui/estimates/feature';
import { WbsTypeClients, WbsTypeDto } from 'libs/ecui/twineui/work-breakdown-structures/data-access/src/lib/models/dto/wbstype';
import { WbsHierarchy } from '../../../../data/WbsHierarchy';
import { WbsType } from '../../../../data/WbsType';

describe('EstimateWbsComponent', () => {
  let component: EstimateWbsComponent;
  let fixture: ComponentFixture<EstimateWbsComponent>;
  let estimate: Estimate;

  beforeEach(waitForAsync(() => {
    const systemWbsesFacadeStub = <any>{
      get allSystemWbses$() {
        return of([]);
      },
      clearSelectedWbsTypes() {},
      get deletedWbsType$() {
        return of();
      },
      clearDeletedWbsType() {},
      deleteWbsType() {},
      loadAllSystemWbses() {}
    };
    const estimateServiceStub = <any>{
      get() {
        return of([]);
      }
    };

    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        MatIconModule,
        FormsModule,
        HttpClientModule,
        UiCommonModule,
        TranslocoModule,
        StoreModule.forRoot({}),
        TranslocoLocaleModule.init()
      ],
      declarations: [EstimateWbsComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: Store },
        { provide: SystemwbsesFacade, useFactory: () => systemWbsesFacadeStub },
        { provide: EstimatesConfig, useValue: {} },
        { provide: EstimateService, useFactory: () => estimateServiceStub },
        { provide: EstimateItemService },
        { provide: EstimateTotalsService }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EstimateWbsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should check ngOnInit - AllSystemWbses, delete wbstype', () => {
    component.estimate = new Estimate('3', 'test');
    component.estimate.projectId = '1';
    const systemWbsesFacade = TestBed.inject(SystemwbsesFacade);
    const wbses = [];
    let wbs = new WbsTypeDto();
    wbs.id = '1';
    wbs.isOnline = true;
    wbs.wbsTypeClient = WbsTypeClients.system;
    wbses.push(wbs);

    wbs = new WbsTypeDto();
    wbs.id = '2';
    wbs.isOnline = true;
    wbs.wbsTypeClient = WbsTypeClients.estimate;
    wbs.clientId = '3';
    wbses.push(wbs);

    spyOnProperty(systemWbsesFacade, 'allSystemWbses$', 'get').and.returnValue(of(wbses));
    component.ngOnInit();
    expect(component.wbsTypesOfEstimate.length).toBe(1);

    component.estimate = new Estimate('4', 'test1');
    component.estimate.projectId = '1';
  });

  it('should check else part of ngOnInit - AllSystemWbses', () => {
    const systemWbsesFacade = TestBed.inject(SystemwbsesFacade);
    spyOnProperty(systemWbsesFacade, 'allSystemWbses$', 'get').and.returnValue(of(undefined));
    component.ngOnInit();
    expect(component.wbsTypesOfEstimate.length).toBe(0);
  });

  it('should open create panel', () => {
    const systemWbsesFacade = TestBed.inject(SystemwbsesFacade);
    const spy1 = spyOn(systemWbsesFacade, 'clearSelectedWbsTypes');
    const spy = spyOn(component.createPanelView, 'emit');
    component.onOpenSidePanel();
    expect(spy).toHaveBeenCalled();
    expect(spy1).toHaveBeenCalled();
  });

  it('should show the snackbar', () => {
    component.showSnackbar('snackbar', SnackbarEntryActionType.None);
    fixture.detectChanges();
    expect(component.showSnackbar).toBeTruthy();

    component.showSnackbar('snackbar', SnackbarEntryActionType.None, SnackbarEntryMessageType.Success);
    expect(component.showSnackbar).toBeTruthy();

    const systemWbsesFacade = TestBed.inject(SystemwbsesFacade);
    const spy = spyOnProperty(systemWbsesFacade, 'deletedWbsType$', 'get');
    spy.and.returnValue(of(undefined));
    spyOn(component, 'showSnackbar');
    component.ngOnInit();
    expect(component.showSnackbar).not.toHaveBeenCalled();
  });

  it('should get deleted wbs id and display snackbar', () => {
    const systemWbsesFacade = TestBed.inject(SystemwbsesFacade);
    const spy = spyOnProperty(systemWbsesFacade, 'deletedWbsType$', 'get');
    spy.and.returnValue(of('123'));
    spyOn(component, 'showSnackbar');
    component.ngOnInit();
    expect(component.showSnackbar).toHaveBeenCalled();
  });

  it('else part of more clicked', () => {
    const systemWbsesFacade = TestBed.inject(SystemwbsesFacade);
    const spy = spyOn(systemWbsesFacade, 'deleteWbsType');
    component.moreClicked('undefined', undefined);
    expect(spy).not.toHaveBeenCalled();
  });

  it('delete on more clicked', () => {
    estimate = new Estimate('21', 'test 1');
    EstimateDataSource.buildMockEstimate(estimate, 10);
    component.estimate = estimate;
    const wbsTypes = estimate.wbsTypes.getAll();

    const wbsHierarchy = new WbsHierarchy(estimate.id, wbsTypes[0].id, wbsTypes[0].name, wbsTypes[0].code);
    const wbsType = new WbsType(estimate.id, wbsTypes[0].id, wbsTypes[0].name, wbsTypes[0].code);
    wbsHierarchy.wbsTypes = [wbsType];

    estimate.wbsHierarchies.add(wbsHierarchy);

    const wbsTypeDto = new WbsTypeDto();
    wbsTypeDto.id = wbsHierarchy.id;
    //const spy = spyOn(component, 'onPromptDelete');
    component.moreClicked(MoreKeys.Delete, wbsTypeDto);
    // expect(spy).toHaveBeenCalled();
  });

  it('Should show confirmDeleteModal when onPromptDelete is called with false ', () => {
    component.estimateWbsType = new WbsTypeDto();
    component.estimateWbsType.name = 'test';
    const spy = spyOn(component.confirmDeleteModal, 'show');
    component.onPromptDelete(false);
    expect(spy).toHaveBeenCalled();
  });

  it('should navigate to wbs page', () => {
    const systemWbsesFacade = TestBed.inject(SystemwbsesFacade);
    const spy = spyOn(systemWbsesFacade, 'clearSelectedWbsTypes');
    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigate');
    component.onKeyUpNavigateToWBSPage({ key: KeyboardEventKey.Enter } as KeyboardEvent, '123');
    component.onKeyUpNavigateToWBSPage({ key: KeyboardEventKey.Space } as KeyboardEvent, '123');
    component.onKeyUpNavigateToWBSPage({ key: KeyboardEventKey.ArrowUp } as KeyboardEvent, '123');
    expect(spy).toHaveBeenCalled();
    expect(routerSpy).toHaveBeenCalled();
  });

  it('Should call deleteWbsType once user confirm to delete in popup', () => {
    component.estimateWbsType = new WbsTypeDto();
    component.estimateWbsType.id = '1';
    component.estimateWbsType.name = 'test';

    estimate = new Estimate('@test', 'test estimate');
    EstimateDataSource.buildMockEstimate(estimate, 10);
    component.estimate = estimate;
    const wbsTypes = component.estimate.wbsTypes.getAll();
    const wbsHierarchy = new WbsHierarchy(estimate.id, wbsTypes[0].id, wbsTypes[0].name, wbsTypes[0].code);
    wbsTypes[0].wbsHierarchy = wbsHierarchy;

    component.deleteLowestWbsTypeId = wbsTypes[0].id;
    component.mepEstimate = new MEPEstimateDto();

    const systemWbsesFacade = TestBed.inject(SystemwbsesFacade);
    const spy = spyOn(systemWbsesFacade, 'deleteWbsType');

    component.confirmDeleteOk();
    expect(spy).toHaveBeenCalled();
  });

  it('Else part - should call deleteWbsType once user confirm to delete in popup', () => {
    component.estimateWbsType = new WbsTypeDto();
    component.estimateWbsType.id = '1';
    component.estimateWbsType.name = 'test';

    estimate = new Estimate('@test', 'test estimate');
    EstimateDataSource.buildMockEstimate(estimate, 10);
    component.estimate = estimate;
    const wbsTypes = component.estimate.wbsTypes.getAll();

    component.deleteLowestWbsTypeId = wbsTypes[0].id;
    component.mepEstimate = new MEPEstimateDto();

    const systemWbsesFacade = TestBed.inject(SystemwbsesFacade);
    const spy = spyOn(systemWbsesFacade, 'deleteWbsType');

    component.confirmDeleteOk();
    expect(spy).toHaveBeenCalled();
  });

  it('Else part for Wbs type was deleted', () => {
    estimate = new Estimate('@test1', 'test estimate 1');
    const wbsTypeId = '1';
    const estimateDataAccess: EstimateDataAccess = undefined;
    component.wbsTypeWasDeleted(estimate, wbsTypeId, estimateDataAccess);
  });
});
