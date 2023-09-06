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
import { StateService } from '../../application-services/state.service';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/core/model';
import { Catalog } from '@hcworkspace/data-models/estimate-models';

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

  const stateServiceStub = {
    activeTakeoff$: of(),
    selectedSize$: of(),
    contentSize$: of(),
  };

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.forRoot(), FormsModule, ReactiveFormsModule],
      declarations: [TakeoffAutoFittingsPreviewComponent, MockComponent(MEPGridComponent)],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TakeoffAutoFittingsGridColumnDefinition, useFactory: () => columnDefinitionsStub },
        { provide: AutomaticFittingsFacade, useFactory: () => automaticFittingsFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub },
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

    it('should NOT populate the dataSource with items when activeTakeoff is null', () => {
      const stateService = TestBed.inject(StateService);
      const automaticFittingsFacade = TestBed.inject(AutomaticFittingsFacade);
      stateService.activeTakeoff$ = of(null);
      stateService.selectedSize$ = of('1/2');
      stateService.contentSize$ = of('2');
      automaticFittingsFacade.fittingsSolutions$ = of(<EstimateLineItem[]>[
        { annotationId: '1', itemDescription: 'pipe description 1' },
      ]);

      fixture = TestBed.createComponent(TakeoffAutoFittingsPreviewComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.gridOptions.dataSource).toBeTruthy();
      expect(component.gridOptions.dataSource).toEqual([]);
    });

    it('should NOT populate the dataSource with items when activeTakeoff.length is not defined', () => {
      const stateService = TestBed.inject(StateService);
      const automaticFittingsFacade = TestBed.inject(AutomaticFittingsFacade);
      stateService.activeTakeoff$ = of(<ActiveTakeoff>{ description: 'test' });
      stateService.selectedSize$ = of('1/2');
      stateService.contentSize$ = of('2');
      automaticFittingsFacade.fittingsSolutions$ = of(<EstimateLineItem[]>[
        { annotationId: '1', itemDescription: 'pipe description 1' },
      ]);

      fixture = TestBed.createComponent(TakeoffAutoFittingsPreviewComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.gridOptions.dataSource).toBeTruthy();
      expect(component.gridOptions.dataSource).toEqual([]);
    });

    [
      Catalog.BuildingData,
      Catalog.Topaz
    ].forEach((testCaseCatalog) => {
      it('dataSource should contain itemDetai.sizeString with selectedSize for content items', () => {
        const stateService = TestBed.inject(StateService);
        stateService.contentSize$ = of('2');

        const activeTakeoff = <ActiveTakeoff>{ description: 'pipe description', length: 10, catalog: testCaseCatalog };
        stateService.activeTakeoff$ = of(activeTakeoff);

        const expectedSelectedSize = '1/2';
        stateService.selectedSize$ = of(expectedSelectedSize);

        const automaticFittingsFacade = TestBed.inject(AutomaticFittingsFacade);
        const fittingSolutions = <EstimateLineItem[]>[
          { annotationId: '1', itemDescription: 'pipe description 1' }
        ];
        automaticFittingsFacade.fittingsSolutions$ = of(fittingSolutions);

        const expectedLengthItem = <any>{
          itemDescription: activeTakeoff.description,
          sizeString: expectedSelectedSize,
          quantity: activeTakeoff.length
        }

        fixture = TestBed.createComponent(TakeoffAutoFittingsPreviewComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        expect(component.gridOptions.dataSource).toBeTruthy();
        expect(component.gridOptions.dataSource).toEqual([expectedLengthItem, ...fittingSolutions]);
      });
    });

    it('dataSource should contain itemDetai.sizeString with contentSize for custom items', () => {
      const stateService = TestBed.inject(StateService);
      stateService.selectedSize$ = of('1/2');
      
      const expectedcontentSize = '1/2';
      stateService.contentSize$ = of(expectedcontentSize);

      const activeTakeoff = <ActiveTakeoff>{ description: 'description', length: 10, catalog: Catalog.Custom };
      stateService.activeTakeoff$ = of(activeTakeoff);

      const automaticFittingsFacade = TestBed.inject(AutomaticFittingsFacade);
      const fittingSolutions = <EstimateLineItem[]>[
        { annotationId: '2', itemDescription: 'pipe description 2' }
      ];
      automaticFittingsFacade.fittingsSolutions$ = of(fittingSolutions);

      const expectedLengthItem = <any>{
        itemDescription: activeTakeoff.description,
        sizeString: expectedcontentSize,
        quantity: activeTakeoff.length
      }

      fixture = TestBed.createComponent(TakeoffAutoFittingsPreviewComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.gridOptions.dataSource).toBeTruthy();
      expect(component.gridOptions.dataSource).toEqual([expectedLengthItem, ...fittingSolutions]);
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
