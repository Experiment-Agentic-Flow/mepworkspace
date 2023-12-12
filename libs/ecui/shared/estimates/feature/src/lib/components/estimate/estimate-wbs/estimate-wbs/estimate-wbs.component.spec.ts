import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { EstimateWbsComponent } from './estimate-wbs.component';
import { of } from 'rxjs';
import { TranslocoModule, TranslocoTestingModule } from '@ngneat/transloco';
import { Store, StoreModule } from '@ngrx/store';
import { SystemwbsesFacade } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { RouterTestingModule } from '@angular/router/testing';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { Router } from '@angular/router';
import { EstimateService, MEPEstimateDto, EstimateItemService, EstimatesConfig, EstimateTotalsService } from '@hcworkspace/ecui/shared/estimates/data-access';
import { UiCommonModule, SnackbarEntryActionType, SnackbarEntryMessageType, MoreKeys } from '@hcworkspace/ecui/ui-common';
import { KeyboardEventKey } from 'libs/ecui/ui-common/src/lib/components/common/keyboard';
import { Estimate, EstimateDataAccess, EstimateDataSource } from '@hcworkspace/ecui/shared/estimates/feature';
import { WbsTypeClients, WbsTypeDto } from 'libs/ecui/shared/work-breakdown-structures/data-access/src/lib/models/dto/wbstype';
import { WbsHierarchy } from '../../../../data/WbsHierarchy';
import { WbsType } from '../../../../data/WbsType';
import { WbsServiceStub } from 'libs/ecui/shared/work-breakdown-structures/data-access/src/lib/services/wbs.service.spec';
import { ChangeType, TrackableChangeUpdate } from '@hcworkspace/ecui/utils-common';

describe('EstimateWbsComponent', () => {
  let component: EstimateWbsComponent;
  let fixture: ComponentFixture<EstimateWbsComponent>;
  let estimate: Estimate;

  beforeEach(async() => {
    const systemWbsesFacadeStub = <any>{
      get allSystemWbses$() {
        return of([]);
      },
      get getUpdated$() {
        return of({});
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

    await TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        FormsModule,
        HttpClientModule,
        UiCommonModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        StoreModule.forRoot({}),
        TranslocoLocaleModule
      ],
      declarations: [EstimateWbsComponent],
      providers: [
        { provide: Store },
        { provide: SystemwbsesFacade, useFactory: () => systemWbsesFacadeStub },
        { provide: EstimatesConfig, useValue: {} },
        { provide: EstimateService, useFactory: () => estimateServiceStub },
        { provide: EstimateItemService },
        WbsServiceStub.provide(),
        { provide: EstimateTotalsService }
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EstimateWbsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.estimate = new Estimate('3', 'test');
    component.estimate.projectId = '1';
    component.estimateDataAccess = new EstimateDataAccess(new MEPEstimateDto(), estimate, undefined, undefined, undefined);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  //no longer needed
  // it('should check ngOnInit - AllSystemWbses, delete wbstype', () => {
  //   component.estimate = new Estimate('3', 'test');
  //   component.estimate.projectId = '1';
  //   component.estimateDataAccess = new EstimateDataAccess(new MEPEstimateDto(), estimate, undefined, undefined, undefined);

  //   const systemWbsesFacade = TestBed.inject(SystemwbsesFacade);
  //   const wbses = [];
  //   let wbs = new WbsTypeDto();
  //   wbs.id = '1';
  //   wbs.isOnline = true;
  //   wbs.wbsTypeClient = WbsTypeClients.system;
  //   wbses.push(wbs);

  //   wbs = new WbsTypeDto();
  //   wbs.id = '2';
  //   wbs.isOnline = true;
  //   wbs.wbsTypeClient = WbsTypeClients.estimate;
  //   wbs.clientId = '3';
  //   wbses.push(wbs);

  //   //spyOnProperty(systemWbsesFacade, 'allSystemWbses$', 'get').and.returnValue(of(wbses));
  //   component.ngOnInit();
  //   expect(component.wbsHierarchies.length).toBe(0);

  //   component.estimate = new Estimate('4', 'test1');
  //   component.estimate.projectId = '1';

  //   component.notifyOpenWbsItems(wbs);
  // });

  // it('should check else part of ngOnInit - AllSystemWbses', () => {
  //   const systemWbsesFacade = TestBed.inject(SystemwbsesFacade);
  //   spyOnProperty(systemWbsesFacade, 'allSystemWbses$', 'get').and.returnValue(of(undefined));
  //   component.ngOnInit();
  //   expect(component.wbsHierarchies.length).toBe(0);
  // });

  it('should open create panel', () => {
    const systemWbsesFacade = TestBed.inject(SystemwbsesFacade);
    //const spy1 = spyOn(systemWbsesFacade, 'clearSelectedWbsTypes');
    const spy = spyOn(component.createPanelView, 'emit');
    component.onOpenSidePanel();
    expect(spy).toHaveBeenCalled();
    //expect(spy1).toHaveBeenCalled();
  });

  it('should show the snackbar', () => {
    component.showSnackbar('snackbar');
    fixture.detectChanges();
    expect(component.showSnackbar).toBeTruthy();

    component.showSnackbar('snackbar');
    expect(component.showSnackbar).toBeTruthy();

    const systemWbsesFacade = TestBed.inject(SystemwbsesFacade);
    const spy = spyOnProperty(systemWbsesFacade, 'deletedWbsType$', 'get');
    spy.and.returnValue(of(undefined) as any);
    spyOn(component, 'showSnackbar');
    component.ngOnInit();
    expect(component.showSnackbar).not.toHaveBeenCalled();
  });

  it('should get deleted wbs id and display snackbar', () => {
    estimate = new Estimate('@test1', 'test estimate 1');
    component.wbsHierarchyToDelete = new WbsHierarchy(estimate, "1", "Test", "test", [new WbsType(estimate, "2", "", "")]);
    const systemWbsesFacade = TestBed.inject(SystemwbsesFacade);
    const spy = spyOnProperty(systemWbsesFacade, 'deletedWbsType$', 'get');
    spy.and.returnValue(of('123') as any);
    spyOn(component, 'showSnackbar');
    component.ngOnInit();
    expect(component.showSnackbar).toHaveBeenCalled();
  });

  it('else part of more clicked', () => {
    estimate = new Estimate('21', 'test 1');
    const systemWbsesFacade = TestBed.inject(SystemwbsesFacade);
    const spy = spyOn(systemWbsesFacade, 'deleteWbsType');

    component.estimateDataAccess = new EstimateDataAccess(new MEPEstimateDto(), estimate, undefined, undefined, undefined);

    component.moreClicked('undefined', undefined);
    expect(spy).not.toHaveBeenCalled();
  });

  it('delete on more clicked', () => {
    estimate = new Estimate('21', 'test 1');
    EstimateDataSource.buildMockEstimate(estimate, 10);
    component.estimate = estimate;
    component.estimateDataAccess = new EstimateDataAccess(new MEPEstimateDto(), estimate, undefined, undefined, undefined);

    const wbsTypes = estimate.wbsTypes.getAll();

    const wbsHierarchy = new WbsHierarchy(estimate.id, wbsTypes[0].id, wbsTypes[0].name, wbsTypes[0].code);
    const wbsType = new WbsType(estimate.id, wbsTypes[0].id, wbsTypes[0].name, wbsTypes[0].code);
    wbsHierarchy.wbsTypes = [wbsType];

    estimate.wbsHierarchies.add(wbsHierarchy);

    //const spy = spyOn(component, 'onPromptDelete');
    component.moreClicked(MoreKeys.Delete, wbsHierarchy);
    // expect(spy).toHaveBeenCalled();
  });

  it('Should show confirmDeleteModal when onPromptDelete is called with false ', () => {
    const spy = spyOn(component.confirmDeleteModal, 'show');
    component.wbsHierarchyToDelete = new WbsHierarchy("", "1", "Test", "test", [new WbsType(estimate, "2", "", "")]);
    component.onPromptDelete(false);
    expect(spy).toHaveBeenCalled();
  });

  // it('should navigate to wbs page', () => {
  //   const systemWbsesFacade = TestBed.inject(SystemwbsesFacade);
  //   const spy = spyOn(systemWbsesFacade, 'clearSelectedWbsTypes');
  //   const router = TestBed.inject(Router);
  //   const routerSpy = spyOn(router, 'navigate');
  //   component.onKeyUpNavigateToWBSPage({ key: KeyboardEventKey.Enter } as KeyboardEvent, '123');
  //   component.onKeyUpNavigateToWBSPage({ key: KeyboardEventKey.Space } as KeyboardEvent, '123');
  //   component.onKeyUpNavigateToWBSPage({ key: KeyboardEventKey.ArrowUp } as KeyboardEvent, '123');
  //   expect(spy).toHaveBeenCalled();
  //   expect(routerSpy).toHaveBeenCalled();
  // });

  it('Should call deleteWbsType once user confirm to delete in popup', () => {
    estimate = new Estimate('@test', 'test estimate');
    EstimateDataSource.buildMockEstimate(estimate, 10);
    component.estimate = estimate;
    const wbsHierarchy = new WbsHierarchy(estimate.id, "1", "Test", "test", [new WbsType(estimate, "2", "", "")]);

    component.deleteLowestWbsTypeId = wbsHierarchy.wbsTypes.last().id;
    component.estimateDataAccess = new EstimateDataAccess(new MEPEstimateDto(), estimate, undefined, undefined, undefined);
    component.wbsHierarchyToDelete = wbsHierarchy;

    const systemWbsesFacade = TestBed.inject(SystemwbsesFacade);
    const spy = spyOn(systemWbsesFacade, 'deleteWbsType');

    component.confirmDeleteOk();
    expect(spy).toHaveBeenCalled();
  });

  it('Else part - should call deleteWbsType once user confirm to delete in popup', () => {

    estimate = new Estimate('@test', 'test estimate');
    EstimateDataSource.buildMockEstimate(estimate, 10);
    component.estimate = estimate;
    const wbsTypes = component.estimate.wbsTypes.getAll();

    component.wbsHierarchyToDelete = new WbsHierarchy(estimate, "1", "Test", "test", [new WbsType(estimate, "2", "", "")]);

    component.deleteLowestWbsTypeId = wbsTypes[0].id;
    component.estimateDataAccess = new EstimateDataAccess(new MEPEstimateDto(), estimate, undefined, undefined, undefined);

    const systemWbsesFacade = TestBed.inject(SystemwbsesFacade);
    const spy = spyOn(systemWbsesFacade, 'deleteWbsType');

    component.confirmDeleteOk();
    expect(spy).toHaveBeenCalled();
  });

  it('Else part for Wbs type was deleted', () => {
    estimate = new Estimate('@test1', 'test estimate 1');
    component.wbsHierarchyToDelete = new WbsHierarchy(estimate, "1", "Test", "test", [new WbsType(estimate, "2", "3", "")]);
    const estimateDataAccess: EstimateDataAccess = new EstimateDataAccess(new MEPEstimateDto(), estimate, undefined, undefined, undefined);
    component.wbsHierarchyWasDeleted(estimate, component.wbsHierarchyToDelete, estimateDataAccess);
  });

  it('should check notifyOpenWbsItems', () => {
    const wbsHierarchy = new WbsHierarchy(undefined, 'wt-1', 'wt name 1');
    const openWbsItemsEmitSpy = spyOn(component.openWbsItems, 'emit');
    const trackableChangeUpdate = new TrackableChangeUpdate("", "", "", "id", "0", "1");
    component.trackableChangeHappened(trackableChangeUpdate);
    component.notifyOpenWbsItems(wbsHierarchy);
    expect(openWbsItemsEmitSpy).toHaveBeenCalled();
  });

  describe('getUpdated$', () => {
    it('should assign updated wbstype name to wbs hierarchy name and emit updated wbstype code', () => {
      estimate = new Estimate('est-1', 'est name 1');
      EstimateDataSource.buildMockEstimate(estimate, 1);
      const wbsHierarchy = new WbsHierarchy(estimate.id, 'wt-1', 'wt name 1');
      estimate.wbsHierarchies.add(wbsHierarchy);

      let wbsTypeDto = new WbsTypeDto();
      wbsTypeDto.id = 'wt-1';
      wbsTypeDto.name = 'wt name 1 updated';
      wbsTypeDto.code = 'wt-code';
      let wbsTypeNotifierEmitSpy = spyOn(component['wbsTypeNotifier']['itemsUpdated'], 'emit');

      const systemWbsesFacade = TestBed.inject(SystemwbsesFacade);
      spyOnProperty(systemWbsesFacade, 'getUpdated$', 'get').and.returnValue(of(wbsTypeDto));

      fixture = TestBed.createComponent(EstimateWbsComponent);
      component = fixture.componentInstance;
      component.estimate = estimate;
      fixture.detectChanges();

      const wbsHierarchyName = component.estimate.wbsHierarchies.getById(wbsHierarchy.id).name;
      expect(wbsHierarchyName).toBe(wbsTypeDto.name);
      expect(wbsTypeNotifierEmitSpy).toHaveBeenCalledWith({
        wbsTypeId: wbsTypeDto.id,
        changeType: ChangeType.Update,
        fieldName: WbsType.nameof('name'),
        oldValue: 'wt name 1',
        newValue: wbsTypeDto.name,
      });
    });

    it('should assign updated wbstype name to wbs hierarchy wbs types name and emit wbs hierarchy code', () => {
      estimate = new Estimate('est-1', 'est name 1');
      EstimateDataSource.buildMockEstimate(estimate, 1);
      const wbsTypes = estimate.wbsTypes.getAll();

      const wbsHierarchy = new WbsHierarchy(estimate.id, wbsTypes[0].id, wbsTypes[0].name, wbsTypes[0].code);
      const wbsType = new WbsType(estimate.id, 'wt-1', wbsTypes[0].name, wbsTypes[0].code);
      wbsHierarchy.wbsTypes = [wbsType];

      estimate.wbsHierarchies.add(wbsHierarchy);

      let wbsTypeDto = new WbsTypeDto();
      wbsTypeDto.id = 'wt-1';
      wbsTypeDto.name = 'wt-name-updated';
      wbsTypeDto.code = wbsTypes[0].code;
      wbsTypeDto.parentWorkBreakDownTypeId = 'parent-id';
      wbsTypeDto.rootWorkBreakDownTypeId = wbsHierarchy.id;
      let wbsTypeNotifierEmitSpy = spyOn(component['wbsTypeNotifier']['itemsUpdated'], 'emit');

      const systemWbsesFacade = TestBed.inject(SystemwbsesFacade);
      spyOnProperty(systemWbsesFacade, 'getUpdated$', 'get').and.returnValue(of(wbsTypeDto));

      fixture = TestBed.createComponent(EstimateWbsComponent);
      component = fixture.componentInstance;
      component.estimate = estimate;
      fixture.detectChanges();

      const hierarchy = component.estimate.wbsHierarchies.getById(wbsHierarchy.id);
      expect(hierarchy.wbsTypes[0].name).toBe(wbsType.name);
      expect(wbsTypeNotifierEmitSpy).toHaveBeenCalledWith({
        wbsTypeId: wbsTypeDto.id,
        changeType: ChangeType.Update,
        fieldName: WbsType.nameof('name'),
        oldValue: hierarchy.name,
        newValue: wbsTypeDto.name,
      });
    });
  });
});
