import { provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, tick, waitForAsync } from '@angular/core/testing';
import { Project } from '@hcworkspace/shared/platform/projects/model';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import {
  BomLineResponse,
  BomModel,
  CrossReference,
  Paginated,
  Pricing,
  Product,
  SourceEnum,
} from '@hcworkspace/sxui/procurement-projects/model';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { DxPopupModule } from 'devextreme-angular';
import { MockDirective, MockService } from 'ng-mocks';
import { EMPTY, Subject, of } from 'rxjs';
import { CombineBomsDialogComponent } from './combine-boms-dialog';

describe('CombineBomsDialog', () => {
  let component: CombineBomsDialogComponent;
  let fixture: ComponentFixture<CombineBomsDialogComponent>;
  let selectedBoms: BomModel[];
  let mockBomLine: BomLineResponse;
  let mockBomLines: Paginated<BomLineResponse>;

  beforeEach(waitForAsync(() => {
    const projectsFacadeStub = MockService(SxuiProjectsFacade, {
      selectedProject$: EMPTY,
      selectedBoms$: EMPTY,
      bomLines$: EMPTY,
      isLoadBomLinesFailure$: EMPTY,
      isAddNewBomFailure$: EMPTY,
      isAddNewBomSuccess$: EMPTY,
      isAddNewBomLinesFailure$: EMPTY,
      isAddNewBomLinesSuccess$: EMPTY,
      addNewBom: () => {},
      addNewBomLines: () => {},
      deleteBom: () => {},
      selectedBoms: () => {},
      loadBomLines: () => {},
    });

    const toastServiceStub = MockService(MepToastService, {
      success: () => {},
      error: () => {},
    });

    selectedBoms = [
      {
        id: 'id-1',
        projectId: 'project-1',
        name: 'name1',
        description: 'description',
        applicationName: 'application-name',
        createDate: new Date(),
        createdBy: 'createdBy',
        lastUpdatedDate: new Date(),
      },
    ];

    mockBomLine = {
      id: 'id',
      catalog: 'catalog-1',
      bomId: 'bomId',
      lastUpdatedDate: new Date(),
      pricing: {
        uomQuantity: 1,
        sourcePrice: 10,
        supplierPrice: 1000,
        unitPrice: 1000,
      } as Pricing,
      product: {
        description: 'description',
        manufacturerName: 'manufacturer-name',
        type: 'type',
        size: 'size',
      } as Product,
      quantity: 20,
      references: [
        {
          source: 'source',
          identifier: 'identifier',
        } as CrossReference,
      ] as CrossReference[],
    } as BomLineResponse;

    mockBomLines = {
      itemCount: 2,
      items: [mockBomLine, mockBomLine] as BomLineResponse[],
      pageNumber: 1,
      pageSize: 1,
      totalItems: 2,
      totalPages: 2,
    } as Paginated<BomLineResponse>;

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
        DxPopupModule,
      ],
      declarations: [CombineBomsDialogComponent, MockDirective(SpinnerDirective)],
      providers: [
        { provide: SxuiProjectsFacade, useFactory: () => projectsFacadeStub },
        { provide: MepToastService, useFactory: () => toastServiceStub },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CombineBomsDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('CombineBomsForm', () => {
    it('should create the combineBomsForm with bomName and bomDescription', () => {
      const fixture = TestBed.createComponent(CombineBomsDialogComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      expect(component.bomNameControl).toBeTruthy();
      expect(component.bomDescriptionControl).toBeTruthy();
    });

    [
      {
        bomName: '',
        bomDescription: 'description',
      },
      {
        bomName: null,
        bomDescription: 'description',
      },
      {
        bomName: undefined,
        bomDescription: 'description',
      },
    ].forEach((data) => {
      it('the combineBomsForm should be invalid', () => {
        const fixture = TestBed.createComponent(CombineBomsDialogComponent);
        const component = fixture.componentInstance;

        fixture.detectChanges();

        component.bomNameControl.setValue(data.bomName);
        component.bomDescriptionControl.setValue(data.bomDescription);

        expect(component.combineBomsForm.valid).toEqual(false);
      });
    });

    it('the combineBomsForm should be valid', () => {
      const fixture = TestBed.createComponent(CombineBomsDialogComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      component.bomNameControl.setValue('bomName');
      component.bomDescriptionControl.setValue('bomDescription');

      expect(component.combineBomsForm.valid).toEqual(true);
    });
  });

  describe('closePopUp', () => {
    it('should emit the closeEvent when the cancel click was pressed', () => {
      const fixture = TestBed.createComponent(CombineBomsDialogComponent);
      const component = fixture.componentInstance;

      const cancelSpy = spyOn(component.closeEvent, 'emit');

      fixture.detectChanges();
      component.closePopUp();

      expect(cancelSpy).toHaveBeenCalled();
    });
  });

  describe('onCombineEvent', () => {
    let translocoService: TranslocoService;
    let projectsFacade: SxuiProjectsFacade;
    let toastService: MepToastService;

    let isAddNewBomFailure: Subject<any>;
    let isAddNewBomSuccess: Subject<any>;
    let isAddNewBomLinesFailure: Subject<any>;
    let isAddNewBomLinesSuccess: Subject<any>;
    let isLoadBomLinesFailure: Subject<any>;

    beforeEach(() => {
      isAddNewBomFailure = new Subject();
      isAddNewBomSuccess = new Subject();
      isAddNewBomLinesFailure = new Subject();
      isAddNewBomLinesSuccess = new Subject();
      isLoadBomLinesFailure = new Subject();

      translocoService = TestBed.inject(TranslocoService);
      projectsFacade = TestBed.inject(SxuiProjectsFacade);

      spyOn(projectsFacade, 'loadBomLines');
      spyOn(projectsFacade, 'addNewBom');
      spyOn(projectsFacade, 'addNewBomLines');
      spyOn(projectsFacade, 'deleteBom');
      spyOn(projectsFacade, 'selectedBoms');

      projectsFacade.isAddNewBomFailure$ = isAddNewBomFailure.asObservable();
      projectsFacade.isAddNewBomSuccess$ = isAddNewBomSuccess.asObservable();
      projectsFacade.isAddNewBomLinesFailure$ = isAddNewBomLinesFailure.asObservable();
      projectsFacade.isAddNewBomLinesSuccess$ = isAddNewBomLinesSuccess.asObservable();
      projectsFacade.isLoadBomLinesFailure$ = isLoadBomLinesFailure.asObservable();

      projectsFacade.selectedBoms$ = of(selectedBoms);
      projectsFacade.bomLines$ = of(mockBomLines);
      projectsFacade.selectedProject$ = of({ id: 'projectId', name: 'projectName' } as Project);

      toastService = TestBed.inject(MepToastService);
      spyOn(toastService, 'error');
      spyOn(toastService, 'success');

      fixture = TestBed.createComponent(CombineBomsDialogComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.bomNameControl.setValue('bom-name');
      component.bomDescriptionControl.setValue('bom-description');

      spyOn(component.closeEvent, 'emit');
      spyOn(component.combineCompletedEvent, 'emit');
    });

    it('should dispaly a error toast message when the bomLines were not loaded', fakeAsync(() => {
      spyOn(translocoService, 'translateObject' as any)
        .withArgs('procurementProjects.combineBomsFailure')
        .and.returnValue('Failed to combine boms');

      fixture.detectChanges();
      component.onCombineEvent();

      tick(100);
      isLoadBomLinesFailure.next(true);

      expect(component.showSpinner).toEqual(false);
      expect(projectsFacade.loadBomLines).toHaveBeenCalled();
      expect(component.closeEvent.emit).not.toHaveBeenCalled();
      expect(component.combineCompletedEvent.emit).not.toHaveBeenCalled();
      expect(toastService.error).toHaveBeenCalledWith('Failed to combine boms', null, 4000);
    }));

    it('should dispaly a error toast message when the bom was not created', fakeAsync(() => {
      spyOn(translocoService, 'translateObject' as any)
        .withArgs('procurementProjects.combineBomsFailure')
        .and.returnValue('Failed to combine boms');

      fixture.detectChanges();
      component.onCombineEvent();

      tick(100);
      isAddNewBomFailure.next(true);

      expect(component.showSpinner).toEqual(false);
      expect(projectsFacade.loadBomLines).toHaveBeenCalled();
      expect(projectsFacade.addNewBom).toHaveBeenCalled();
      expect(component.closeEvent.emit).not.toHaveBeenCalled();
      expect(component.combineCompletedEvent.emit).not.toHaveBeenCalled();
      expect(toastService.error).toHaveBeenCalledWith('Failed to combine boms', null, 4000);
    }));

    it('should dispaly a error toast message when the bomLines were not added to bom', fakeAsync(() => {
      spyOn(translocoService, 'translateObject' as any)
        .withArgs('procurementProjects.combineBomsFailure')
        .and.returnValue('Failed to combine boms');

      fixture.detectChanges();
      component.onCombineEvent();

      tick(100);
      isAddNewBomSuccess.next(true);
      isAddNewBomLinesFailure.next(true);

      expect(component.showSpinner).toEqual(false);
      expect(projectsFacade.loadBomLines).toHaveBeenCalled();
      expect(projectsFacade.addNewBom).toHaveBeenCalled();
      expect(projectsFacade.addNewBomLines).toHaveBeenCalled();
      expect(component.closeEvent.emit).not.toHaveBeenCalled();
      expect(component.combineCompletedEvent.emit).not.toHaveBeenCalled();
      expect(toastService.error).toHaveBeenCalledWith('Failed to combine boms', null, 4000);
    }));

    it('should dispaly a success toast message when the boms were combined', fakeAsync(() => {
      spyOn(translocoService, 'translateObject' as any)
        .withArgs('procurementProjects.combineBomsSuccess')
        .and.returnValue('The boms were combined');

      fixture.detectChanges();
      component.onCombineEvent();

      tick(100);
      isAddNewBomSuccess.next(true);
      isAddNewBomLinesSuccess.next(true);

      expect(component.showSpinner).toEqual(false);
      expect(projectsFacade.loadBomLines).toHaveBeenCalled();
      expect(projectsFacade.addNewBom).toHaveBeenCalled();
      expect(projectsFacade.addNewBomLines).toHaveBeenCalled();
      expect(projectsFacade.selectedBoms).toHaveBeenCalledWith([]);
      expect(component.closeEvent.emit).toHaveBeenCalled();
      expect(component.combineCompletedEvent.emit).toHaveBeenCalled();
      expect(toastService.success).toHaveBeenCalledWith('The boms were combined', null, 4000);
    }));
  });

  describe('getCrossReferences', () => {
    it('should set the right source when the current source is ComponentId', () => {
      const fixture = TestBed.createComponent(CombineBomsDialogComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();
      const result = component['getCrossReferences'](
        [{ source: 'ComponentId', identifier: '1234' }],
        SourceEnum.UpcCode
      );

      expect(result).toEqual([{ source: 'UpcCode', identifier: '1234' }]);
    });

    it('should not change nothing when the source is not ComponentId', () => {
      const fixture = TestBed.createComponent(CombineBomsDialogComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();
      const result = component['getCrossReferences']([{ source: 'UpcCode', identifier: '1234' }], SourceEnum.UpcCode);

      expect(result).toEqual([{ source: 'UpcCode', identifier: '1234' }]);
    });
  });
});
