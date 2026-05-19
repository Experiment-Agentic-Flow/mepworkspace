import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideZoneChangeDetection } from '@angular/core';
import { EstimateWbsComponent } from './estimate-wbs.component';
import { of } from 'rxjs';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { Store, StoreModule } from '@ngrx/store';
import { RouterTestingModule } from '@angular/router/testing';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { EstimateService, MEPEstimateDto, EstimateItemService, EstimatesConfig, EstimateTotalsService } from '@hcworkspace/ecui/shared/estimates/data-access';
import { UiCommonModule, MoreKeys } from '@hcworkspace/ecui/ui-common';
import { Estimate, EstimateChangeNotifier, EstimateDataAccess, EstimateDataSource } from '@hcworkspace/ecui/shared/estimates/feature';
import { WbsHierarchy } from '../../../../data/WbsHierarchy';
import { WbsType } from '../../../../data/WbsType';
import { WbsServiceStub } from 'libs/ecui/shared/work-breakdown-structures/data-access/src/lib/services/wbs.service.spec';
import { TrackableChangeUpdate } from '@hcworkspace/ecui/utils-common';
import { WbsLoadSaveServiceStub } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { WbsLoadSaveService } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';

describe('EstimateWbsComponent', () => {
  let component: EstimateWbsComponent;
  let fixture: ComponentFixture<EstimateWbsComponent>;
  let estimate: Estimate;

  const esSvc = <any> {
    update: (value: MEPEstimateDto) => of(value)
  };
  const eiSvc = <any>{
    // batchdelete(request: any) { return of(request) },
    delete: (id: any) => of(true),
    // batchaddOldTakeoffService(request: any) { return of(request) },
    add: (dto: any) => of(dto),
    addEstimateItems: (value: string[]) => of([])
  };
  const totalSvc = <any>{
    updateEstimateTotalsById(item: any) {
      return of(true);
    },
    createEstimateTotals(item: any) {
      return of(item);
    },
    deleteEstimateTotalsById(id: string) {
      return of(true);
    },
    batchUpdateTotalsPageItems(items: object[]) {
      return of(items?.length ?? 0);
    },
    batchAddTotalsPageItems(items: object[]) {
      return of(items?.length ?? 0);
    },
    batchDeleteTotalsPageItemsByIds(ids: string[]) {
      return of(ids?.length ?? 0);
    }
  };
  const wbsLoadSave = <any>{
    updateWbsEstimateIntersects(item: any) {
      return of(true);
    },
    addOrUpdateWbsEstimateIntersects(item: any) {
      return of(item);
    },
    deleteWbsEstimateIntersects(id: string) {
      return of(true);
    },
    get wbsItemIntersectsUpdated$() {
      return of(undefined)
    },
    get wbsItemIntersectsUpdateFailed$() {
      return of(undefined)
    },
    get wbsItemIntersectsDeleted$() {
      return of(undefined)
    },
    get wbsItemIntersectsDeleteFailed$() {
      return of(undefined)
    }

  };

  const ecNotifier = new EstimateChangeNotifier();

  beforeEach(async() => {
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
        { provide: EstimatesConfig, useValue: {} },
        { provide: EstimateService, useFactory: () => estimateServiceStub },
        { provide: EstimateItemService },
        WbsServiceStub.provide(),
        WbsLoadSaveServiceStub.provide(),
        { provide: EstimateTotalsService },
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EstimateWbsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.estimate = new Estimate('3', 'test');
    component.estimate.projectId = '1';
    component.estimateDataAccess = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
  });

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('ngOnInit', () => {
    it('should nor show the snackbar with wbsHierarchyDeleted$ undefined ', () => {
      component.showSnackbar('snackbar');
      fixture.detectChanges();
      expect(component.showSnackbar).toBeTruthy();

      component.showSnackbar('snackbar');
      expect(component.showSnackbar).toBeTruthy();

      const wbsLoadSave = TestBed.inject(WbsLoadSaveService);
      const spy = spyOnProperty(wbsLoadSave, 'wbsHierarchyDeleted$', 'get');
      spy.and.returnValue(of(undefined) as any);
      spyOn(component, 'showSnackbar');
      component.ngOnInit();
      expect(component.showSnackbar).not.toHaveBeenCalled();
    });

    it('should get deleted wbs id and display snackbar', () => {
      estimate = new Estimate('@test1', 'test estimate 1');
      component.wbsHierarchyToDelete = new WbsHierarchy(estimate, "1", "Test", "test", [new WbsType(estimate, "2", "", "")]);
      const wbsLoadSave = TestBed.inject(WbsLoadSaveService);
      const spy = spyOnProperty(wbsLoadSave, 'wbsHierarchyDeleted$', 'get');
      spy.and.returnValue(of(component.wbsHierarchyToDelete.id) as any);
      spyOn(component, 'showSnackbar');
      component.ngOnInit();
      expect(component.showSnackbar).toHaveBeenCalled();
    });
  });

  describe('moreClicked', () => {
    it('else part of more clicked', () => {
      estimate = new Estimate('21', 'test 1');
      const wbsLoadSave = TestBed.inject(WbsLoadSaveService);
      const spy = spyOn(wbsLoadSave, 'deleteWbsHierarchy');

      component.estimateDataAccess = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);

      component.moreClicked('undefined', undefined);
      expect(spy).not.toHaveBeenCalled();
    });

    it('delete on more clicked', () => { // COVERAGE_ONLY
      estimate = new Estimate('21', 'test 1');
      EstimateDataSource.buildMockEstimate(estimate, 10);
      component.estimate = estimate;
      component.estimateDataAccess = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);

      const wbsTypes = estimate.wbsTypes.getAll();

      const wbsHierarchy = new WbsHierarchy(estimate.id, wbsTypes[0].id, wbsTypes[0].name, wbsTypes[0].code);
      const wbsType = new WbsType(estimate.id, wbsTypes[0].id, wbsTypes[0].name, wbsTypes[0].code);
      wbsHierarchy.wbsTypes = [wbsType];

      estimate.wbsHierarchies.add(wbsHierarchy);

      //const spy = spyOn(component, 'onPromptDelete');
      component.moreClicked(MoreKeys.Delete, wbsHierarchy);
      // expect(spy).toHaveBeenCalled();
    });
  });

  describe('onPromptDelete', () => {
    it('Should show confirmDeleteModal when onPromptDelete is called with false ', () => {
      const spy = spyOn(component.confirmDeleteModal, 'show');
      component.wbsHierarchyToDelete = new WbsHierarchy("", "1", "Test", "test", [new WbsType(estimate, "2", "", "")]);
      component.onPromptDelete(false);
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('confirmDeleteOk', () => {
    it('Should call deleteWbsType once user confirm to delete in popup', () => {
      estimate = new Estimate('@test', 'test estimate');
      EstimateDataSource.buildMockEstimate(estimate, 10);
      component.estimate = estimate;
      const wbsHierarchy = new WbsHierarchy(estimate.id, "1", "Test", "test", [new WbsType(estimate, "2", "", "")]);
      const wbsLoadSave = TestBed.inject(WbsLoadSaveService);

      component.deleteLowestWbsTypeId = wbsHierarchy.wbsTypes.last().id;
      component.estimateDataAccess = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
      component.wbsHierarchyToDelete = wbsHierarchy;

      const spy = spyOn(wbsLoadSave, 'deleteWbsHierarchy');

      component.confirmDeleteOk();
      expect(spy).toHaveBeenCalled();
    });

    it('Else part - should call deleteWbsType once user confirm to delete in popup', () => {

      estimate = new Estimate('@test', 'test estimate');
      EstimateDataSource.buildMockEstimate(estimate, 10);
      component.estimate = estimate;
      const wbsTypes = component.estimate.wbsTypes.getAll();
      const wbsLoadSave = TestBed.inject(WbsLoadSaveService);

      component.wbsHierarchyToDelete = new WbsHierarchy(estimate, "1", "Test", "test", [new WbsType(estimate, "2", "", "")]);

      component.deleteLowestWbsTypeId = wbsTypes[0].id;
      component.estimateDataAccess = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);

      const spy = spyOn(wbsLoadSave, 'deleteWbsHierarchy');

      component.confirmDeleteOk();
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('wbsHierarchyWasDeleted', () => {
    it('Else part for Wbs type was deleted', () => { // COVERAGE_ONLY
      estimate = new Estimate('@test1', 'test estimate 1');
      component.wbsHierarchyToDelete = new WbsHierarchy(estimate, "1", "Test", "test", [new WbsType(estimate, "2", "3", "")]);
      const estimateDataAccess: EstimateDataAccess = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
      component.wbsHierarchyWasDeleted(estimate, component.wbsHierarchyToDelete, estimateDataAccess);
    });
  });

  describe('notifyOpenWbsItems', () => {
    it('should check notifyOpenWbsItems', () => {
      const wbsHierarchy = new WbsHierarchy(undefined, 'wt-1', 'wt name 1');
      const openWbsItemsEmitSpy = spyOn(component.openWbsItems, 'emit');
      const trackableChangeUpdate = new TrackableChangeUpdate("", "", "", "id", "0", "1");
      component.trackableChangeHappened(trackableChangeUpdate);
      component.notifyOpenWbsItems(wbsHierarchy);
      expect(openWbsItemsEmitSpy).toHaveBeenCalled();
    });
  });

});
