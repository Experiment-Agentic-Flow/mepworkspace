import { TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TakeoffAutoFittingsToggleComponent } from '@hcworkspace/hcui/takeoff/automatic-fittings/feature';
import {
  TakeoffPanelComponent,
  MEPFormTemplateDirective,
  TakeoffPricingAndLaborComponent,
} from '@hcworkspace/hcui/takeoff/core/feature';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { Store, StoreModule } from '@ngrx/store';
import { MockComponent, MockDirective, MockService, ngMocks } from 'ng-mocks';
import { FormGroup } from '@angular/forms';
import { WbsExtendedSelectionComponent } from '@hcworkspace/hcui/wbs/feature';
import { of } from 'rxjs';
import { AccordionComponent } from '@hcworkspace/hcui/shared/ui';
import { TakeoffAssembliesFeatureStateServiceInterface } from '@hcworkspace/hcui/takeoff/assemblies/feature';
import { AssemblyTakeoffDetailComponent } from 'libs/hcui/takeoff/assemblies/feature/src/lib/components/assembly-takeoff-detail/assembly-takeoff-detail.component';
import { EditAssemblyPanelComponent } from './edit-assembly-panel.component';
import { AssemblyFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { SimpleChange } from '@angular/core';


describe('EditAssemblyPanelComponent', () => {
  const assemblyFacade = MockService(AssemblyFacade);

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        StoreModule.forRoot({})
      ],
      declarations: [
        EditAssemblyPanelComponent,
        MockComponent(TakeoffPanelComponent),
        MockComponent(TakeoffAutoFittingsToggleComponent),
        MockDirective(MEPFormTemplateDirective),
        MockComponent(WbsExtendedSelectionComponent),
        MockComponent(TakeoffPricingAndLaborComponent),
        MockComponent(AssemblyTakeoffDetailComponent),
        MockComponent(AccordionComponent),
      ],
      providers: [
        Store,
        {
          provide: TakeoffAssembliesFeatureStateServiceInterface,
          useFactory: () => MockService(TakeoffAssembliesFeatureStateServiceInterface),
        },
        {
          provide: AssemblyFacade,
          useFactory: () => assemblyFacade,
        },
      ],
    }).compileComponents();
    TestBed.overrideProvider(AssemblyFacade, { useFactory: () => assemblyFacade });
  }));

  it('should create', () => {
    const stateService = TestBed.inject(TakeoffAssembliesFeatureStateServiceInterface);
    stateService.currency$ = of('');
    stateService.customerWbsNodes$ = of([]);
        
    const fixture = TestBed.createComponent(EditAssemblyPanelComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should set a translated panel title', () => {
    const stateService = TestBed.inject(TakeoffAssembliesFeatureStateServiceInterface);
    stateService.currency$ = of('');
    stateService.customerWbsNodes$ = of([]);
  
    const fixture = TestBed.createComponent(EditAssemblyPanelComponent);
    fixture.detectChanges();

    let panel = fixture.debugElement.query(By.directive(TakeoffPanelComponent)).injector.get(TakeoffPanelComponent);
    expect(panel.title).toEqual('en.assembliesTakeoffFeature.editAssemblyPanel.editAssembly');
  });

  describe('onTakeoffCommitted', () => {
    it('should call takeoffSaveChanges when take off is committed', () => {
      const stateService = TestBed.inject(TakeoffAssembliesFeatureStateServiceInterface);
      stateService.currency$ = of('');
      stateService.customerWbsNodes$ = of([]);
      let assemblyFacade = TestBed.inject(AssemblyFacade);
      spyOn(assemblyFacade, "takeoffEdited");
      const fixture = TestBed.createComponent(EditAssemblyPanelComponent);      

      const panel = fixture.debugElement.query(By.directive(TakeoffPanelComponent)).injector.get(TakeoffPanelComponent);

      panel.committed.emit();

      expect(assemblyFacade.takeoffEdited).toHaveBeenCalled();
    });
  });

  describe('onAddAssemblyItemClicked', () => {
    it('should set isAssemblyItemSearchVisible to true', () => {
      const stateService = TestBed.inject(TakeoffAssembliesFeatureStateServiceInterface);
      stateService.currency$ = of('');
      stateService.customerWbsNodes$ = of([]);
      const fixture = TestBed.createComponent(EditAssemblyPanelComponent);
      const component = fixture.componentInstance;
      component.isAssemblyItemSearchVisible = false;

      component.onAddAssemblyItemClicked();

      expect(component.isAssemblyItemSearchVisible).toEqual(true);
    });
  });

  describe('onAssemblyItemSearchClosed', () => {
    it('should set isAssemblyItemSearchVisible to false', () => {
      const stateService = TestBed.inject(TakeoffAssembliesFeatureStateServiceInterface);
      stateService.currency$ = of('');
      stateService.customerWbsNodes$ = of([]);
      const fixture = TestBed.createComponent(EditAssemblyPanelComponent);
      const component = fixture.componentInstance;
      component.isAssemblyItemSearchVisible = true;

      component.onAssemblyItemSearchClosed();

      expect(component.isAssemblyItemSearchVisible).toEqual(false);
    });
  });

  describe('WbsComponent', () => {
    it('should have the takeoffForm set', () => {
      const stateService = TestBed.inject(TakeoffAssembliesFeatureStateServiceInterface);
      stateService.currency$ = of('');
      stateService.customerWbsNodes$ = of([]);
  
      const fixture = TestBed.createComponent(EditAssemblyPanelComponent);
      fixture.detectChanges();
      const expectedForm = new FormGroup({});

      const mockDirective = ngMocks.findInstances(MEPFormTemplateDirective).find((x) => x.templateName == 'details');
      ngMocks.render(mockDirective, mockDirective, expectedForm);

      const wbsComponent = fixture.debugElement
        .query(By.directive(WbsExtendedSelectionComponent))
        .injector.get(WbsExtendedSelectionComponent);

      expect(wbsComponent.form).toBe(expectedForm);
    });

    it('should load WBS data when slider opens', () => {
        const workBreakdown2 = <any>{
          id: '12',
          nodeName: 'node12_test',
          treeId: 'tr12',
          treeName: 'WorkBreakdown2',
          forestId: 'forest_test',
        };
        const workBreakdown3 = <any>{
          id: '13',
          nodeName: 'node13_test',
          treeId: 'tr13',
          treeName: 'WorkBreakdown3',
          forestId: 'forest_test',
        };
        const wbsMockData = <any>[
          {
            id: '12',
            nodeName: 'node12_test',
            treeId: 'tr12',
            treeName: 'WorkBreakdown2',
          },
          {
            id: '11',
            nodeName: 'office area test',
            treeId: 'wbs_1',
            treeName: 'Workbreakdown1',
          },
          {
            id: '13',
            nodeName: 'node13_test',
            treeId: 'tr13',
            treeName: 'WorkBreakdown3',
          },
          {
            id: '14',
            nodeName: 'level 2',
            treeId: 'wbs_1',
            treeName: 'Workbreakdown4',
          },
        ];
  
        const expectedSelectedWbsItems = <any>[
          {
            id: '12',
            nodeName: 'node12_test',
            treeId: 'tr12',
            treeName: 'WorkBreakdown2',
          },
          {
            id: '13',
            nodeName: 'node13_test',
            treeId: 'tr13',
            treeName: 'WorkBreakdown3',
          },
        ];
  
        const stateService = TestBed.inject(TakeoffAssembliesFeatureStateServiceInterface);
        stateService.customerWbsNodes$ = of(wbsMockData);
        stateService.currency$ = of('');        
        const fixture = TestBed.createComponent(EditAssemblyPanelComponent);
  
        let component = fixture.componentInstance;
        component.editItem = <any>{
          itemDescription: 'description',
          catalogNumber: 'catalog-number',
          sizeString: 'size',
          isAssembly: true,
          estimateId: 'estimateId',
          id: 'id',
          workBreakdown2: workBreakdown2.nodeName,
          workBreakdown3: workBreakdown3.nodeName,
          wbsMetadata: {
            workBreakdown2: {
              nodeId: workBreakdown2.id,
              forestId: workBreakdown2.forestId,
              treeId: workBreakdown2.treeId,
            },
            workBreakdown3: {
              nodeId: workBreakdown3.id,
              forestId: workBreakdown3.forestId,
              treeId: workBreakdown3.treeId,
            },
          },
        };

        fixture.detectChanges();
        const change = new SimpleChange(undefined, component.editItem, true);
        component.ngOnChanges({editItem: change});
        expect(component.selectedWbsItems).toEqual(expectedSelectedWbsItems);
    });
  });

  describe('TakeoffPricingAndLaborComponent', () => {
    it('should not show the price and labor quantity and set the currency and the price and labor captions', () => {
      const expectedCurrency = 'USD';
      let stateService = TestBed.inject(TakeoffAssembliesFeatureStateServiceInterface);
      stateService.currency$ = of(expectedCurrency);
      stateService.customerWbsNodes$ = of([]);

      const fixture = TestBed.createComponent(EditAssemblyPanelComponent);
      fixture.detectChanges();
      const expectedForm = new FormGroup({});

      const mockDirective = ngMocks.findInstances(MEPFormTemplateDirective).find((x) => x.templateName == 'details');
      ngMocks.render(mockDirective, mockDirective, expectedForm);

      let pricingAndLaborComponent = fixture.debugElement
        .query(By.directive(TakeoffPricingAndLaborComponent))
        .injector.get(TakeoffPricingAndLaborComponent);

      expect(pricingAndLaborComponent.currency).toBe('USD');
      expect(pricingAndLaborComponent.showLaborQuantity).toBe(false);
      expect(pricingAndLaborComponent.showPriceQuantity).toBe(false);
      expect(pricingAndLaborComponent.priceColumnCaption).toBe(
        'en.assembliesTakeoffFeature.takeoffPanel.priceColumnCaption'
      );
      expect(pricingAndLaborComponent.laborColumnCaption).toBe(
        'en.assembliesTakeoffFeature.takeoffPanel.laborColumnCaption'
      );
    });
  });

  describe('TakeoffPricingAndLaborComponent', () => {
    it('should not show the price and labor quantity and set the currency and the price and labor captions', () => {
      const expectedCurrency = 'USD';
      let stateService = TestBed.inject(TakeoffAssembliesFeatureStateServiceInterface);
      stateService.currency$ = of(expectedCurrency);
      stateService.customerWbsNodes$ = of([]);

      const fixture = TestBed.createComponent(EditAssemblyPanelComponent);
      fixture.detectChanges();
      const expectedForm = new FormGroup({});

      const mockDirective = ngMocks.findInstances(MEPFormTemplateDirective).find((x) => x.templateName == 'details');
      ngMocks.render(mockDirective, mockDirective, expectedForm);

      let pricingAndLaborComponent = fixture.debugElement
        .query(By.directive(TakeoffPricingAndLaborComponent))
        .injector.get(TakeoffPricingAndLaborComponent);

      expect(pricingAndLaborComponent.currency).toBe('USD');
      expect(pricingAndLaborComponent.showLaborQuantity).toBe(false);
      expect(pricingAndLaborComponent.showPriceQuantity).toBe(false);
      expect(pricingAndLaborComponent.priceColumnCaption).toBe(
        'en.assembliesTakeoffFeature.takeoffPanel.priceColumnCaption'
      );
      expect(pricingAndLaborComponent.laborColumnCaption).toBe(
        'en.assembliesTakeoffFeature.takeoffPanel.laborColumnCaption'
      );
    });
  });
});
