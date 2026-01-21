import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { AutomaticFittingsFacade } from '@hcworkspace/hcui/takeoff/automatic-fittings/data-access';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/core/model';
import { CustomItemsTakeoffFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { LibraryTakeoffFacade } from '@hcworkspace/hcui/takeoff/library/data-access';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { TakeoffAutoFittingsGridColumnDefinition } from './configuration/takeoff-auto-fittings-preview-grid-column-definition';
import { TakeoffAutoFittingsPreviewComponent } from './takeoff-auto-fittings-preview.component';
import { signal, provideZoneChangeDetection } from '@angular/core';

describe('TakeoffAutoFittingsPreviewComponent', () => {
  let component: TakeoffAutoFittingsPreviewComponent;
  let fixture: ComponentFixture<TakeoffAutoFittingsPreviewComponent>;

  const columnDefinitionsStub = MockService(TakeoffAutoFittingsGridColumnDefinition, {
    description: { dataField: 'itemDescription' },
    size: { dataField: 'sizeString' },
    quantity: { dataField: 'quantity' },
  });

  const automaticFittingsFacadeStub = {
    fittingsSolutions$: of({}),
  } as AutomaticFittingsFacade;

  const coreTakeoffFacadeStub = MockService(CoreTakeoffFacade, {
    activeTakeoff$: EMPTY,
  });

  const libraryTakeoffFacadeStub = MockService(LibraryTakeoffFacade, {
    selectedSize$: EMPTY,
  });

  const customItemsTakeofFacadeStub = MockService(CustomItemsTakeoffFacade, {
    contentSize$: EMPTY,
  });

  const sharedGraphicalTakeoffApiStub = MockService(SharedGraphicalTakeoffApi, {
    multiPageRunInfo: signal(undefined),
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
        FormsModule,
        ReactiveFormsModule,
      ],
      declarations: [TakeoffAutoFittingsPreviewComponent, MockComponent(MEPGridComponent)],
      providers: [
        { provide: TakeoffAutoFittingsGridColumnDefinition, useFactory: () => columnDefinitionsStub },
        { provide: AutomaticFittingsFacade, useFactory: () => automaticFittingsFacadeStub },
        {
          provide: CoreTakeoffFacade,
          useFactory: () => coreTakeoffFacadeStub,
        },
        {
          provide: LibraryTakeoffFacade,
          useFactory: () => libraryTakeoffFacadeStub,
        },
        {
          provide: SharedGraphicalTakeoffApi,
          useFactory: () => sharedGraphicalTakeoffApiStub,
        },
        {
          provide: CustomItemsTakeoffFacade,
          useFactory: () => customItemsTakeofFacadeStub,
        },
        provideZoneChangeDetection()
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TakeoffAutoFittingsPreviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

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

    it('should configure gridOptions', () => {
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockImplementation((key) => {
        if (key === 'takeoffAutomaticFittings.automaticFittingsGrid.noItems') {
          return 'No fittings generated yet' as any;
        }
        return '' as any;
      });
      fixture = TestBed.createComponent(TakeoffAutoFittingsPreviewComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.gridOptions.noDataText).toEqual('No fittings generated yet');
    });

    it('should NOT populate the dataSource with items when activeTakeoff is null', () => {
      const coreTakeoffFacade: CoreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
      coreTakeoffFacade.activeTakeoff$ = of(null);

      const libraryTakeoffFacade: LibraryTakeoffFacade = TestBed.inject(LibraryTakeoffFacade);
      libraryTakeoffFacade.selectedSize$ = of('1/2');

      const customItemsTakeoffFacade: CustomItemsTakeoffFacade = TestBed.inject(CustomItemsTakeoffFacade);
      customItemsTakeoffFacade.contentSize$ = of('2');

      const automaticFittingsFacade = TestBed.inject(AutomaticFittingsFacade);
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
      const coreTakeoffFacade: CoreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
      coreTakeoffFacade.activeTakeoff$ = of(<ActiveTakeoff>{ description: 'test' });

      const libraryTakeoffFacade: LibraryTakeoffFacade = TestBed.inject(LibraryTakeoffFacade);
      libraryTakeoffFacade.selectedSize$ = of('1/2');

      const customItemsTakeoffFacade: CustomItemsTakeoffFacade = TestBed.inject(CustomItemsTakeoffFacade);
      customItemsTakeoffFacade.contentSize$ = of('2');

      const automaticFittingsFacade = TestBed.inject(AutomaticFittingsFacade);
      automaticFittingsFacade.fittingsSolutions$ = of(<EstimateLineItem[]>[
        { annotationId: '1', itemDescription: 'pipe description 1' },
      ]);

      fixture = TestBed.createComponent(TakeoffAutoFittingsPreviewComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.gridOptions.dataSource).toBeTruthy();
      expect(component.gridOptions.dataSource).toEqual([]);
    });

    [Catalog.BuildingData, Catalog.Topaz].forEach((testCaseCatalog) => {
      it('dataSource should contain itemDetail.sizeString with selectedSize for content items', () => {
        const coreTakeoffFacade: CoreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
        const activeTakeoff = <ActiveTakeoff>{ description: 'pipe description', length: 10, catalog: testCaseCatalog };
        coreTakeoffFacade.activeTakeoff$ = of(activeTakeoff);

        const libraryTakeoffFacade: LibraryTakeoffFacade = TestBed.inject(LibraryTakeoffFacade);
        const expectedSelectedSize = '1/2';
        libraryTakeoffFacade.selectedSize$ = of(expectedSelectedSize);

        const customItemsTakeoffFacade: CustomItemsTakeoffFacade = TestBed.inject(CustomItemsTakeoffFacade);
        customItemsTakeoffFacade.contentSize$ = of('2');

        const automaticFittingsFacade = TestBed.inject(AutomaticFittingsFacade);
        const fittingSolutions = <EstimateLineItem[]>[{ annotationId: '1', itemDescription: 'pipe description 1' }];
        automaticFittingsFacade.fittingsSolutions$ = of(fittingSolutions);

        const expectedLengthItem = <any>{
          itemDescription: activeTakeoff.description,
          sizeString: expectedSelectedSize,
          quantity: activeTakeoff.length,
        };

        fixture = TestBed.createComponent(TakeoffAutoFittingsPreviewComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();

        expect(component.gridOptions.dataSource).toBeTruthy();
        expect(component.gridOptions.dataSource).toEqual([...fittingSolutions, expectedLengthItem]);
      });
    });

    it('dataSource should contain itemDetail.sizeString with contentSize for custom items', () => {
      const coreTakeoffFacade: CoreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
      const activeTakeoff = <ActiveTakeoff>{ description: 'pipe description', length: 10, catalog: Catalog.Custom };
      coreTakeoffFacade.activeTakeoff$ = of(activeTakeoff);

      const libraryTakeoffFacade: LibraryTakeoffFacade = TestBed.inject(LibraryTakeoffFacade);
      libraryTakeoffFacade.selectedSize$ = of('1/2');

      const customItemsTakeoffFacade: CustomItemsTakeoffFacade = TestBed.inject(CustomItemsTakeoffFacade);
      const expectedcontentSize = '2';
      customItemsTakeoffFacade.contentSize$ = of(expectedcontentSize);

      const automaticFittingsFacade = TestBed.inject(AutomaticFittingsFacade);
      const fittingSolutions = <EstimateLineItem[]>[{ annotationId: '2', itemDescription: 'pipe description 2' }];
      automaticFittingsFacade.fittingsSolutions$ = of(fittingSolutions);

      const expectedLengthItem = <any>{
        itemDescription: activeTakeoff.description,
        sizeString: expectedcontentSize,
        quantity: activeTakeoff.length,
      };

      fixture = TestBed.createComponent(TakeoffAutoFittingsPreviewComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.gridOptions.dataSource).toBeTruthy();
      expect(component.gridOptions.dataSource).toEqual([...fittingSolutions, expectedLengthItem]);
    });

    it('dataSource should contain the solutions in reverse order and the parent item at the end', () => {
      const coreTakeoffFacade: CoreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
      const activeTakeoff = <ActiveTakeoff>{
        description: 'pipe description',
        length: 10,
        catalog: Catalog.TopazNaElectrical,
      };
      coreTakeoffFacade.activeTakeoff$ = of(activeTakeoff);

      const libraryTakeoffFacade: LibraryTakeoffFacade = TestBed.inject(LibraryTakeoffFacade);
      const expectedSelectedSize = '1/2';
      libraryTakeoffFacade.selectedSize$ = of(expectedSelectedSize);

      const customItemsTakeoffFacade: CustomItemsTakeoffFacade = TestBed.inject(CustomItemsTakeoffFacade);
      customItemsTakeoffFacade.contentSize$ = of('2');

      const automaticFittingsFacade = TestBed.inject(AutomaticFittingsFacade);
      const fittingSolutions = <EstimateLineItem[]>[
        { id: '1', itemDescription: 'Bend 1' },
        { id: '2', itemDescription: 'Bend 2' },
        { id: '3', itemDescription: 'Bend 3' },
      ];
      automaticFittingsFacade.fittingsSolutions$ = of(fittingSolutions);

      const expectedFittingSolutionsInDataSource = <EstimateLineItem[]>[
        { id: '3', itemDescription: 'Bend 3' },
        { id: '2', itemDescription: 'Bend 2' },
        { id: '1', itemDescription: 'Bend 1' },
      ];
      const expectedLengthItem = <any>{
        itemDescription: activeTakeoff.description,
        sizeString: expectedSelectedSize,
        quantity: activeTakeoff.length,
      };

      fixture = TestBed.createComponent(TakeoffAutoFittingsPreviewComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.gridOptions.dataSource).toBeTruthy();
      expect(component.gridOptions.dataSource).toEqual([...expectedFittingSolutionsInDataSource, expectedLengthItem]);
    });

    describe('empty solutions condition', () => {
        it('should clear dataSource when solutions is null and multiPageRunInfo is undefined', () => {
          const coreTakeoffFacade: CoreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
          coreTakeoffFacade.activeTakeoff$ = of(<ActiveTakeoff>{ description: 'test' });

          const libraryTakeoffFacade: LibraryTakeoffFacade = TestBed.inject(LibraryTakeoffFacade);
          libraryTakeoffFacade.selectedSize$ = of('1/2');

          const customItemsTakeoffFacade: CustomItemsTakeoffFacade = TestBed.inject(CustomItemsTakeoffFacade);
          customItemsTakeoffFacade.contentSize$ = of('2');

          const automaticFittingsFacade = TestBed.inject(AutomaticFittingsFacade);
          automaticFittingsFacade.fittingsSolutions$ = of(null);

          const sharedGraphicalTakeoffApi = TestBed.inject(SharedGraphicalTakeoffApi);
          jest.spyOn(sharedGraphicalTakeoffApi, 'multiPageRunInfo').mockImplementation(signal(undefined));

          fixture = TestBed.createComponent(TakeoffAutoFittingsPreviewComponent);
          component = fixture.componentInstance;
          fixture.detectChanges();

          expect(component.gridOptions.dataSource).toEqual([]);
        });

        it('should clear dataSource when solutions is an empty array and multiPageRunInfo is undefined', () => {
          const coreTakeoffFacade: CoreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
          coreTakeoffFacade.activeTakeoff$ = of(<ActiveTakeoff>{ description: 'test' });

          const libraryTakeoffFacade: LibraryTakeoffFacade = TestBed.inject(LibraryTakeoffFacade);
          libraryTakeoffFacade.selectedSize$ = of('1/2');

          const customItemsTakeoffFacade: CustomItemsTakeoffFacade = TestBed.inject(CustomItemsTakeoffFacade);
          customItemsTakeoffFacade.contentSize$ = of('2');

          const automaticFittingsFacade = TestBed.inject(AutomaticFittingsFacade);
          automaticFittingsFacade.fittingsSolutions$ = of(<EstimateLineItem[]>[]);

          const sharedGraphicalTakeoffApi = TestBed.inject(SharedGraphicalTakeoffApi);
          jest.spyOn(sharedGraphicalTakeoffApi, 'multiPageRunInfo').mockImplementation(signal(undefined));

          fixture = TestBed.createComponent(TakeoffAutoFittingsPreviewComponent);
          component = fixture.componentInstance;
          fixture.detectChanges();

          expect(component.gridOptions.dataSource).toEqual([]);
        });

        it('should NOT clear dataSource when solutions is empty but multiPageRunInfo is defined', () => {
          const coreTakeoffFacade: CoreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
          coreTakeoffFacade.activeTakeoff$ = of(<ActiveTakeoff>{ description: 'test' });

          const libraryTakeoffFacade: LibraryTakeoffFacade = TestBed.inject(LibraryTakeoffFacade);
          libraryTakeoffFacade.selectedSize$ = of('1/2');

          const customItemsTakeoffFacade: CustomItemsTakeoffFacade = TestBed.inject(CustomItemsTakeoffFacade);
          customItemsTakeoffFacade.contentSize$ = of('2');

          const automaticFittingsFacade = TestBed.inject(AutomaticFittingsFacade);
          automaticFittingsFacade.fittingsSolutions$ = of(<EstimateLineItem[]>[]);

          const sharedGraphicalTakeoffApi = TestBed.inject(SharedGraphicalTakeoffApi);
          jest
            .spyOn(sharedGraphicalTakeoffApi, 'multiPageRunInfo')
            .mockImplementation(signal({ multiPageId: 'multi-page-id' } as any));

          fixture = TestBed.createComponent(TakeoffAutoFittingsPreviewComponent);
          component = fixture.componentInstance;
          // Set initial dataSource to verify it's not cleared
          component.gridOptions.dataSource = [{ itemDescription: 'existing data' }];
          fixture.detectChanges();

          expect(component.gridOptions.dataSource).not.toEqual([]);
        });

        it('should NOT clear dataSource when solutions has items regardless of multiPageRunInfo', () => {
          const coreTakeoffFacade: CoreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
          coreTakeoffFacade.activeTakeoff$ = of(<ActiveTakeoff>{ description: 'test' });

          const libraryTakeoffFacade: LibraryTakeoffFacade = TestBed.inject(LibraryTakeoffFacade);
          libraryTakeoffFacade.selectedSize$ = of('1/2');

          const customItemsTakeoffFacade: CustomItemsTakeoffFacade = TestBed.inject(CustomItemsTakeoffFacade);
          customItemsTakeoffFacade.contentSize$ = of('2');

          const automaticFittingsFacade = TestBed.inject(AutomaticFittingsFacade);
          automaticFittingsFacade.fittingsSolutions$ = of(<EstimateLineItem[]>[
            { annotationId: '1', itemDescription: 'pipe description 1' },
          ]);

          const sharedGraphicalTakeoffApi = TestBed.inject(SharedGraphicalTakeoffApi);
          jest.spyOn(sharedGraphicalTakeoffApi, 'multiPageRunInfo').mockImplementation(signal(undefined));

          fixture = TestBed.createComponent(TakeoffAutoFittingsPreviewComponent);
          component = fixture.componentInstance;
          // Set initial dataSource to verify it's not cleared
          component.gridOptions.dataSource = [{ itemDescription: 'existing data' }];
          fixture.detectChanges();

          expect(component.gridOptions.dataSource).not.toEqual([]);
        });
      });
    });
  });
});
