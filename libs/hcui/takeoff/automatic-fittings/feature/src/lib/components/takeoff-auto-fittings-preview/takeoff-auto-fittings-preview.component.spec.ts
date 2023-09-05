import { TakeoffAutoFittingsPreviewComponent } from './takeoff-auto-fittings-preview.component';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockComponent, MockService } from 'ng-mocks';
import { TakeoffAutoFittingsGridColumnDefinition } from './configuration/takeoff-auto-fittings-preview-grid-column-definition';
import { of } from 'rxjs';
import { AutomaticFittingsFacade } from '@hcworkspace/hcui/takeoff/automatic-fittings/data-access';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';

describe('TakeoffAutoFittingsPreviewComponent', () => {
  let component: TakeoffAutoFittingsPreviewComponent;
  let fixture: ComponentFixture<TakeoffAutoFittingsPreviewComponent>;

  const columnDefinitionsStub = MockService(TakeoffAutoFittingsGridColumnDefinition, {
    description: { dataField: 'itemDescription' },
    size: { dataField: 'sizeString' },
    quantity: { dataField: 'quantity' },
  });

  const automaticFittingsFacadeStub = {
    fittingsSolutions$: of(),
  } as AutomaticFittingsFacade;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.forRoot(), FormsModule, ReactiveFormsModule],
      declarations: [TakeoffAutoFittingsPreviewComponent, MockComponent(MEPGridComponent)],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TakeoffAutoFittingsGridColumnDefinition, useFactory: () => columnDefinitionsStub },
        { provide: AutomaticFittingsFacade, useFactory: () => automaticFittingsFacadeStub },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(TakeoffAutoFittingsPreviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should set the gridOptions', () => {
      expect(component.gridOptions.columns).toBeTruthy();
      expect(component.gridOptions.columns.length).toEqual(3);
      expect(component.gridOptions.columns[0].dataField).toEqual(columnDefinitionsStub.description.dataField);
      expect(component.gridOptions.columns[1].dataField).toEqual(columnDefinitionsStub.size.dataField);
      expect(component.gridOptions.columns[2].dataField).toEqual(columnDefinitionsStub.quantity.dataField);
      expect(component.gridOptions.allowColumnResizing).toEqual(true);
      expect(component.gridOptions.allowColumnReordering).toEqual(false);
      expect(component.gridOptions.editing.mode).toEqual('cell');
      expect(component.gridOptions.dataSource).toBeTruthy();
    });

    it('should NOT populate the dataSource with items when fittingsSolutions is not defined', () => {
      const automaticFittingsFacade = TestBed.inject(AutomaticFittingsFacade);
      automaticFittingsFacade.fittingsSolutions$ = of();

      fixture = TestBed.createComponent(TakeoffAutoFittingsPreviewComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.gridOptions.dataSource).toBeTruthy();
      expect(component.gridOptions.dataSource).toEqual([]);
    });

    it('should NOT populate the dataSource with items when fittingsSolutions is empty', () => {
      const automaticFittingsFacade = TestBed.inject(AutomaticFittingsFacade);
      automaticFittingsFacade.fittingsSolutions$ = of(<EstimateLineItem[]>[]);

      fixture = TestBed.createComponent(TakeoffAutoFittingsPreviewComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.gridOptions.dataSource).toBeTruthy();
      expect(component.gridOptions.dataSource).toEqual([]);
    });

    it('should populate the dataSource with items', () => {
      const automaticFittingsFacade = TestBed.inject(AutomaticFittingsFacade);
      const fittingSolutions = <EstimateLineItem[]>[
        { annotationId: '1', itemDescription: 'pipe description 1' },
        { annotationId: '2', itemDescription: 'pipe description 2' },
      ];
      automaticFittingsFacade.fittingsSolutions$ = of(fittingSolutions);

      fixture = TestBed.createComponent(TakeoffAutoFittingsPreviewComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.gridOptions.dataSource).toBeTruthy();
      expect(component.gridOptions.dataSource).toEqual([...fittingSolutions]);
    });
  });

  describe('ngOnDestroy', () => {
    it('should unsubscribe', () => {
      const unsubscribeSpy = spyOn(component.unsubscribe$, 'next');
      component.ngOnDestroy();
      expect(unsubscribeSpy).toHaveBeenCalled();
    });
  });
});
