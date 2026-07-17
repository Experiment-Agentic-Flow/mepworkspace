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
import {
  EstimateService,
  MEPEstimateDto,
  EstimateItemService,
  EstimatesConfig,
  EstimateTotalsService,
} from '@hcworkspace/ecui/shared/estimates/data-access';
import { UiCommonModule, MoreKeys, SnackbarService } from '@hcworkspace/ecui/ui-common';
import {
  Estimate,
  EstimateChangeNotifier,
  EstimateDataAccess,
  EstimateDataSource,
} from '@hcworkspace/ecui/shared/estimates/feature';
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

  const esSvc = <any>{
    update: (value: MEPEstimateDto) => of(value),
  };
  const eiSvc = <any>{
    // batchdelete(request: any) { return of(request) },
    delete: (id: any) => of(true),
    // batchaddOldTakeoffService(request: any) { return of(request) },
    add: (dto: any) => of(dto),
    addEstimateItems: (value: string[]) => of([]),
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
    },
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
      return of(undefined);
    },
    get wbsItemIntersectsUpdateFailed$() {
      return of(undefined);
    },
    get wbsItemIntersectsDeleted$() {
      return of(undefined);
    },
    get wbsItemIntersectsDeleteFailed$() {
      return of(undefined);
    },
  };

  const ecNotifier = new EstimateChangeNotifier();

  beforeEach(async () => {
    const estimateServiceStub = <any>{
      get() {
        return of([]);
      },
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
          },
        }),
        StoreModule.forRoot({}),
        TranslocoLocaleModule,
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
        provideZoneChangeDetection(),
      ],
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
    it('should create', () => {
      // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('wbsHierarchyDeleted$ subscription', () => {
    it('should not show snackbar when wbsHierarchyDeleted$ emits undefined', () => {
      const wbsLoadSaveInj = TestBed.inject(WbsLoadSaveService);
      const deletedSpy = jest.spyOn(wbsLoadSaveInj, 'wbsHierarchyDeleted$', 'get');
      deletedSpy.mockReturnValue(of(undefined) as any);
      const snackbarService = TestBed.inject(SnackbarService);
      const snackbarSpy = jest.spyOn(snackbarService, 'show');
      component.ngOnInit();
      expect(snackbarSpy).not.toHaveBeenCalled();
    });

    it('should not throw and not show snackbar when wbsHierarchyToDelete is undefined and a deletedId is emitted', () => {
      // Covers the optional chaining fix: wbsHierarchyToDelete?.id
      component.wbsHierarchyToDelete = undefined;
      const wbsLoadSaveInj = TestBed.inject(WbsLoadSaveService);
      jest.spyOn(wbsLoadSaveInj, 'wbsHierarchyDeleted$', 'get').mockReturnValue(of('some-deleted-id') as any);
      const snackbarService = TestBed.inject(SnackbarService);
      const snackbarSpy = jest.spyOn(snackbarService, 'show');

      expect(() => component.ngOnInit()).not.toThrow();
      expect(snackbarSpy).not.toHaveBeenCalled();
    });

    it('should show snackbar when wbsHierarchyDeleted$ emits the matching hierarchy id', () => {
      estimate = new Estimate('@test1', 'test estimate 1');
      component.estimate = estimate;
      component.estimateDataAccess = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
      component.wbsHierarchyToDelete = new WbsHierarchy(estimate, '1', 'Test', 'test', [
        new WbsType(estimate, '2', '', ''),
      ]);
      const wbsLoadSaveInj = TestBed.inject(WbsLoadSaveService);
      const deletedSpy = jest.spyOn(wbsLoadSaveInj, 'wbsHierarchyDeleted$', 'get');
      deletedSpy.mockReturnValue(of(component.wbsHierarchyToDelete.id) as any);
      const snackbarService = TestBed.inject(SnackbarService);
      const snackbarSpy = jest.spyOn(snackbarService, 'show');
      component.ngOnInit();
      expect(snackbarSpy).toHaveBeenCalled();
    });

    it('should not show snackbar when wbsHierarchyDeleted$ emits a non-matching hierarchy id', () => {
      estimate = new Estimate('@test1', 'test estimate 1');
      component.estimate = estimate;
      component.estimateDataAccess = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
      component.wbsHierarchyToDelete = new WbsHierarchy(estimate, 'hierarchy-1', 'Test', 'test', [
        new WbsType(estimate, '2', '', ''),
      ]);
      const wbsLoadSaveInj = TestBed.inject(WbsLoadSaveService);
      jest.spyOn(wbsLoadSaveInj, 'wbsHierarchyDeleted$', 'get').mockReturnValue(of('different-id') as any);
      const snackbarService = TestBed.inject(SnackbarService);
      const snackbarSpy = jest.spyOn(snackbarService, 'show');
      component.ngOnInit();
      expect(snackbarSpy).not.toHaveBeenCalled();
    });
  });

  describe('wbsHierarchyDeleteFailed$ subscription', () => {
    it('should not throw and not show snackbar when wbsHierarchyToDelete is undefined and a failure is emitted', () => {
      // Covers the optional chaining fix: wbsHierarchyToDelete?.id in wbsHierarchyDeleteFailed$
      component.wbsHierarchyToDelete = undefined;
      const wbsLoadSaveInj = TestBed.inject(WbsLoadSaveService);
      jest
        .spyOn(wbsLoadSaveInj, 'wbsHierarchyDeleteFailed$', 'get')
        .mockReturnValue(of({ id: 'some-id', error: {} }) as any);
      const snackbarService = TestBed.inject(SnackbarService);
      const snackbarSpy = jest.spyOn(snackbarService, 'show');

      expect(() => component.ngOnInit()).not.toThrow();
      expect(snackbarSpy).not.toHaveBeenCalled();
    });

    it('should show snackbar and clear wbsHierarchyToDelete when wbsHierarchyDeleteFailed$ emits a matching id', () => {
      estimate = new Estimate('@test2', 'test estimate 2');
      component.estimate = estimate;
      component.estimateDataAccess = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
      component.wbsHierarchyToDelete = new WbsHierarchy(estimate, 'hier-fail-1', 'Test', 'test', [
        new WbsType(estimate, '2', '', ''),
      ]);
      const wbsLoadSaveInj = TestBed.inject(WbsLoadSaveService);
      jest
        .spyOn(wbsLoadSaveInj, 'wbsHierarchyDeleteFailed$', 'get')
        .mockReturnValue(of({ id: 'hier-fail-1', error: {} }) as any);
      const snackbarService = TestBed.inject(SnackbarService);
      const snackbarSpy = jest.spyOn(snackbarService, 'show');
      component.ngOnInit();
      expect(snackbarSpy).toHaveBeenCalled();
      expect(component.wbsHierarchyToDelete).toBeUndefined();
    });

    it('should not show snackbar when wbsHierarchyDeleteFailed$ emits a non-matching id', () => {
      estimate = new Estimate('@test3', 'test estimate 3');
      component.estimate = estimate;
      component.estimateDataAccess = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);
      component.wbsHierarchyToDelete = new WbsHierarchy(estimate, 'hier-1', 'Test', 'test', [
        new WbsType(estimate, '2', '', ''),
      ]);
      const wbsLoadSaveInj = TestBed.inject(WbsLoadSaveService);
      jest
        .spyOn(wbsLoadSaveInj, 'wbsHierarchyDeleteFailed$', 'get')
        .mockReturnValue(of({ id: 'different-id', error: {} }) as any);
      const snackbarService = TestBed.inject(SnackbarService);
      const snackbarSpy = jest.spyOn(snackbarService, 'show');
      component.ngOnInit();
      expect(snackbarSpy).not.toHaveBeenCalled();
    });
  });

  describe('moreClicked', () => {
    it('should not call delete confirmation modal when key is not Delete or wbsHierarchy is undefined', () => {
      estimate = new Estimate('21', 'test 1');
      const wbsLoadSaveInj = TestBed.inject(WbsLoadSaveService);
      component.estimateDataAccess = new EstimateDataAccess(
        estimate,
        esSvc,
        eiSvc,
        totalSvc,
        wbsLoadSaveInj,
        ecNotifier
      );
      const showSpy = jest.spyOn(component.confirmDeleteModal, 'show');

      component.moreClicked('undefined', undefined);
      expect(showSpy).not.toHaveBeenCalled();
      expect(component.wbsHierarchyToDelete).toBeUndefined();
    });

    it('should set wbsHierarchyToDelete and call delete confirmation modal when key is Delete and wbsHierarchy is defined', () => {
      estimate = new Estimate('21', 'test 1');
      EstimateDataSource.buildMockEstimate(estimate, 10);
      component.estimate = estimate;
      component.estimateDataAccess = new EstimateDataAccess(estimate, esSvc, eiSvc, totalSvc, wbsLoadSave, ecNotifier);

      const wbsTypes = estimate.wbsTypes.getAll();

      const wbsHierarchy = new WbsHierarchy(estimate.id, wbsTypes[0].id, wbsTypes[0].name, wbsTypes[0].code);
      const wbsType = new WbsType(estimate.id, wbsTypes[0].id, wbsTypes[0].name, wbsTypes[0].code);
      wbsHierarchy.wbsTypes = [wbsType];

      estimate.wbsHierarchies.add(wbsHierarchy);

      const showSpy = jest.spyOn(component.confirmDeleteModal, 'show');
      const initSpy = jest.spyOn(component.confirmDeleteModal, 'init');
      component.moreClicked(MoreKeys.Delete, wbsHierarchy);
      expect(component.wbsHierarchyToDelete).toBe(wbsHierarchy);
      expect(component.deleteLowestWbsTypeId).toBe(wbsType.id);
      expect(initSpy).toHaveBeenCalled();
      expect(showSpy).toHaveBeenCalled();
    });
  });

  describe('onPromptDelete', () => {
    it('should call init and show on confirmDeleteModal when onPromptDelete is called', () => {
      const showSpy = jest.spyOn(component.confirmDeleteModal, 'show');
      const initSpy = jest.spyOn(component.confirmDeleteModal, 'init');
      component.wbsHierarchyToDelete = new WbsHierarchy('', '1', 'Test', 'test', [new WbsType(estimate, '2', '', '')]);
      component.onPromptDelete(false);
      expect(initSpy).toHaveBeenCalled();
      expect(showSpy).toHaveBeenCalled();
    });
  });

  describe('confirmDeleteOk', () => {
    it('should call deleteWbsHierarchy with wbsHierarchyToDelete id when confirmDeleteOk is called', () => {
      estimate = new Estimate('@test', 'test estimate');
      EstimateDataSource.buildMockEstimate(estimate, 10);
      component.estimate = estimate;
      const wbsHierarchy = new WbsHierarchy(estimate.id, '1', 'Test', 'test', [new WbsType(estimate, '2', '', '')]);
      const wbsLoadSaveInj = TestBed.inject(WbsLoadSaveService);

      component.deleteLowestWbsTypeId = wbsHierarchy.wbsTypes.last().id;
      component.estimateDataAccess = new EstimateDataAccess(
        estimate,
        esSvc,
        eiSvc,
        totalSvc,
        wbsLoadSaveInj,
        ecNotifier
      );
      component.wbsHierarchyToDelete = wbsHierarchy;

      const spy = jest.spyOn(wbsLoadSaveInj, 'deleteWbsHierarchy');

      component.confirmDeleteOk();
      expect(spy).toHaveBeenCalledWith('1');
    });

    it('should call deleteWbsHierarchy with wbsHierarchyToDelete id when wbsTypes do not match', () => {
      estimate = new Estimate('@test', 'test estimate');
      EstimateDataSource.buildMockEstimate(estimate, 10);
      component.estimate = estimate;
      const wbsTypes = component.estimate.wbsTypes.getAll();
      const wbsLoadSaveInj = TestBed.inject(WbsLoadSaveService);

      component.wbsHierarchyToDelete = new WbsHierarchy(estimate, '1', 'Test', 'test', [
        new WbsType(estimate, '2', '', ''),
      ]);

      component.deleteLowestWbsTypeId = wbsTypes[0].id;
      component.estimateDataAccess = new EstimateDataAccess(
        estimate,
        esSvc,
        eiSvc,
        totalSvc,
        wbsLoadSaveInj,
        ecNotifier
      );

      const spy = jest.spyOn(wbsLoadSaveInj, 'deleteWbsHierarchy');

      component.confirmDeleteOk();
      expect(spy).toHaveBeenCalledWith('1');
    });
  });

  describe('wbsHierarchyWasDeleted', () => {
    it('should remove wbsHierarchy and wbsTypes from estimate when called with no matching estimate items', () => {
      estimate = new Estimate('@test1', 'test estimate 1');
      const wbsType = new WbsType(estimate, '2', '3', '');
      component.wbsHierarchyToDelete = new WbsHierarchy(estimate, '1', 'Test', 'test', [wbsType]);
      const estimateDataAccess: EstimateDataAccess = new EstimateDataAccess(
        estimate,
        esSvc,
        eiSvc,
        totalSvc,
        wbsLoadSave,
        ecNotifier
      );

      estimate.wbsHierarchies.add(component.wbsHierarchyToDelete);

      component.wbsHierarchyWasDeleted(estimate, component.wbsHierarchyToDelete, estimateDataAccess);

      expect(estimate.wbsHierarchies.getAll().some((h) => h.id === '1')).toBe(false);
    });
  });

  describe('notifyOpenWbsItems', () => {
    it('should emit openWbsItems with wbsTypeId and caller when notifyOpenWbsItems is called', () => {
      const wbsHierarchy = new WbsHierarchy(undefined, 'wt-1', 'wt name 1');
      const openWbsItemsEmitSpy = jest.spyOn(component.openWbsItems, 'emit');
      const trackableChangeUpdate = new TrackableChangeUpdate('', '', '', 'id', '0', '1');
      component.trackableChangeHappened(trackableChangeUpdate);
      component.notifyOpenWbsItems(wbsHierarchy);
      expect(openWbsItemsEmitSpy).toHaveBeenCalledWith({ wbsTypeId: 'wt-1', caller: 'estimate-wbs' });
    });
  });
});
