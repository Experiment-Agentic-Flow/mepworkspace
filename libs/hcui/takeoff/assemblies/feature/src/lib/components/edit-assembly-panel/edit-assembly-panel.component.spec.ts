import { Component, Input, signal, SimpleChange } from '@angular/core';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { FormGroup } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { AccordionComponent } from '@hcworkspace/hcui/shared/ui';
import { AssemblyFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { TakeoffAutoFittingsToggleComponent } from '@hcworkspace/hcui/takeoff/automatic-fittings/feature';
import {
  MEPFormTemplateDirective,
  TakeoffPanelComponent,
  TakeoffPricingAndLaborComponent,
} from '@hcworkspace/hcui/takeoff/core/feature';
import { HcuiWbsApi } from '@hcworkspace/hcui/wbs/api';
import { WbsExtendedSelectionComponent } from '@hcworkspace/hcui/wbs/feature';
import { WbsNodeExtended, WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { SelectedItemsSignalService } from '@hcworkspace/takeoff/estimate/data-access';
import { TakeoffWbsBuilderService } from '@hcworkspace/takeoff/orchestrator/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { Store, StoreModule } from '@ngrx/store';
import { MockComponent, MockDirective, MockService, ngMocks } from 'ng-mocks';
import { AssemblyTakeoffDetailComponent } from '../assembly-takeoff-detail/assembly-takeoff-detail.component';
import { EditAssemblyPanelComponent } from './edit-assembly-panel.component';

@Component({
  selector: 'mep-wbs-select',
  template: '', // Empty template or minimal implementation
  standalone: false,
})
class MockWbsSelectComponent {
  @Input() useSuggestedTags: boolean = false;
  @Input() isTitleVisible: boolean = false;
  @Input() form: any = new FormGroup({});
}

describe('EditAssemblyPanelComponent', () => {
  const assemblyFacade = MockService(AssemblyFacade);
  const estimatesApi = MockService(EstimatesApi, {
    get currency() {
      return signal(null);
    },
  });
  let hcuiWbsApi: HcuiWbsApi;
  let hcuiEstimatesApi: HcuiEstimatesApi;
  let selectedItemsSignalService: SelectedItemsSignalService;
  let takeoffWbsService: TakeoffWbsBuilderService;
  let featureFlagsApi: FeatureFlagsApi;

  beforeEach(async () => {
    selectedItemsSignalService = MockService(SelectedItemsSignalService, {
      get getSelectedItems() {
        return signal([]);
      },
    });
    spyOnAllFunctions(selectedItemsSignalService);

    hcuiEstimatesApi = MockService(HcuiEstimatesApi, {
      estimateWbsTreeList: signal<WorkBreakdownTree[]>([]),
    });

    takeoffWbsService = MockService(TakeoffWbsBuilderService, {
      getWbsTagsForLineItems: jest.fn(),
      setWbsPropertiesForLineItem: jest.fn(),
    });

    hcuiWbsApi = MockService(HcuiWbsApi, {
      selectedTags: signal<WbsNodeExtended[]>([]),
      setSelectedTags: jest.fn(),
    });

    featureFlagsApi = MockService(FeatureFlagsApi, {
      getFlagStatus: () => signal(false),
    });
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        StoreModule.forRoot({}),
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
        MockWbsSelectComponent,
      ],
      providers: [
        Store,
        { provide: EstimatesApi, useFactory: () => estimatesApi },
        {
          provide: AssemblyFacade,
          useFactory: () => assemblyFacade,
        },
        { provide: SelectedItemsSignalService, useValue: selectedItemsSignalService },
        { provide: HcuiEstimatesApi, useValue: hcuiEstimatesApi },
        { provide: TakeoffWbsBuilderService, useValue: takeoffWbsService },
        { provide: HcuiWbsApi, useValue: hcuiWbsApi },
        { provide: FeatureFlagsApi, useFactory: () => featureFlagsApi },
      ],
    }).compileComponents();
    TestBed.overrideProvider(AssemblyFacade, { useFactory: () => assemblyFacade });
  });

  it('should create', () => {
    const estimatesApi = TestBed.inject(EstimatesApi);
    jest.spyOn(estimatesApi, 'currency').mockImplementation(signal(''));
    const fixture = TestBed.createComponent(EditAssemblyPanelComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should set a translated panel title for assembly when assemblyCategory is not Designation', () => {
    const estimatesApi = TestBed.inject(EstimatesApi);
    jest.spyOn(estimatesApi, 'currency').mockImplementation(signal(''));

    const fixture = TestBed.createComponent(EditAssemblyPanelComponent);
    const component = fixture.componentInstance;
    component.editItem = { assemblyCategory: 'Assembly' } as any;
    fixture.detectChanges();

    let panel = fixture.debugElement.query(By.directive(TakeoffPanelComponent)).injector.get(TakeoffPanelComponent);
    expect(panel.title).toEqual('assembliesTakeoffFeature.editAssemblyPanel.editAssembly');
  });

  it('should set a translated panel title for designation when assemblyCategory is Designation', () => {
    const estimatesApi = TestBed.inject(EstimatesApi);
    jest.spyOn(estimatesApi, 'currency').mockImplementation(signal(''));

    const fixture = TestBed.createComponent(EditAssemblyPanelComponent);
    const component = fixture.componentInstance;
    component.editItem = { assemblyCategory: 'Designation' } as any;
    fixture.detectChanges();

    let panel = fixture.debugElement.query(By.directive(TakeoffPanelComponent)).injector.get(TakeoffPanelComponent);
    expect(panel.title).toEqual('assembliesTakeoffFeature.editAssemblyPanel.editDesignation');
  });

  describe('onTakeoffCommitted', () => {
    it('should call takeoffEdited with the drawingId from editItem when take off is committed', () => {
      const estimatesApi = TestBed.inject(EstimatesApi);
      jest.spyOn(estimatesApi, 'currency').mockImplementation(signal(''));
      let assemblyFacade = TestBed.inject(AssemblyFacade);
      jest.spyOn(assemblyFacade, 'takeoffEdited').mockImplementation();
      const fixture = TestBed.createComponent(EditAssemblyPanelComponent);
      const component = fixture.componentInstance;

      const testDrawingId = 'test-drawing-id-123';
      component.editItem = { drawingId: testDrawingId } as any;
      fixture.detectChanges();

      const panel = fixture.debugElement.query(By.directive(TakeoffPanelComponent)).injector.get(TakeoffPanelComponent);

      panel.committed.emit();

      expect(assemblyFacade.takeoffEdited).toHaveBeenCalledWith(testDrawingId);
    });

    it('should call takeoffEdited with undefined when editItem has no drawingId', () => {
      const estimatesApi = TestBed.inject(EstimatesApi);
      jest.spyOn(estimatesApi, 'currency').mockImplementation(signal(''));
      let assemblyFacade = TestBed.inject(AssemblyFacade);
      jest.spyOn(assemblyFacade, 'takeoffEdited').mockImplementation();
      const fixture = TestBed.createComponent(EditAssemblyPanelComponent);
      const component = fixture.componentInstance;

      component.editItem = { id: 'some-id' } as any;
      fixture.detectChanges();

      const panel = fixture.debugElement.query(By.directive(TakeoffPanelComponent)).injector.get(TakeoffPanelComponent);

      panel.committed.emit();

      expect(assemblyFacade.takeoffEdited).toHaveBeenCalledWith(undefined);
    });
  });

  describe('onAddAssemblyItemClicked', () => {
    it('should set isAssemblyItemSearchVisible to true', () => {
      const estimatesApi = TestBed.inject(EstimatesApi);
      jest.spyOn(estimatesApi, 'currency').mockImplementation(signal(''));
      const fixture = TestBed.createComponent(EditAssemblyPanelComponent);
      const component = fixture.componentInstance;
      component.isAssemblyItemSearchVisible = false;

      component.onAddAssemblyItemClicked();

      expect(component.isAssemblyItemSearchVisible).toEqual(true);
    });
  });

  describe('onAssemblyItemSearchClosed', () => {
    it('should set isAssemblyItemSearchVisible to false', () => {
      const estimatesApi = TestBed.inject(EstimatesApi);
      jest.spyOn(estimatesApi, 'currency').mockImplementation(signal(''));
      const fixture = TestBed.createComponent(EditAssemblyPanelComponent);
      const component = fixture.componentInstance;
      component.isAssemblyItemSearchVisible = true;

      component.onAssemblyItemSearchClosed();

      expect(component.isAssemblyItemSearchVisible).toEqual(false);
    });
  });

  describe('WbsComponent', () => {
    it('should have the takeoffForm set', () => {
      const estimatesApi = TestBed.inject(EstimatesApi);
      jest.spyOn(estimatesApi, 'currency').mockImplementation(signal(''));

      const fixture = TestBed.createComponent(EditAssemblyPanelComponent);
      const component = fixture.componentInstance;
      component.editItem = { assemblyCategory: 'Assembly' } as any;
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

      const expectedSelectedWbsKeys = ['12', '13'];

      const estimatesApi = TestBed.inject(EstimatesApi);
      jest.spyOn(estimatesApi, 'currency').mockImplementation(signal(''));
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
      component.ngOnChanges({ editItem: change });
      expect(component.selectedWbsKeys).toEqual(expectedSelectedWbsKeys);
    });
  });

  describe('TakeoffPricingAndLaborComponent', () => {
    it('should not show the price and labor quantity and set the currency and the price and labor captions', () => {
      const expectedCurrency = 'USD';
      const estimatesApi = TestBed.inject(EstimatesApi);
      jest.spyOn(estimatesApi, 'currency').mockImplementation(signal(expectedCurrency));

      const fixture = TestBed.createComponent(EditAssemblyPanelComponent);
      const component = fixture.componentInstance;
      component.editItem = { assemblyCategory: 'Assembly' } as any; // Not a Designation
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
        'assembliesTakeoffFeature.takeoffPanel.priceColumnCaption'
      );
      expect(pricingAndLaborComponent.laborColumnCaption).toBe(
        'assembliesTakeoffFeature.takeoffPanel.laborColumnCaption'
      );
    });

    it('should not render pricing and labor component when assemblyCategory is Designation', () => {
      const expectedCurrency = 'USD';
      const estimatesApi = TestBed.inject(EstimatesApi);
      jest.spyOn(estimatesApi, 'currency').mockImplementation(signal(expectedCurrency));

      const fixture = TestBed.createComponent(EditAssemblyPanelComponent);
      const component = fixture.componentInstance;
      component.editItem = { assemblyCategory: 'Designation' } as any;
      fixture.detectChanges();
      const expectedForm = new FormGroup({});

      const mockDirective = ngMocks.findInstances(MEPFormTemplateDirective).find((x) => x.templateName == 'details');
      ngMocks.render(mockDirective, mockDirective, expectedForm);

      const pricingAndLaborComponents = fixture.debugElement.queryAll(By.directive(TakeoffPricingAndLaborComponent));
      expect(pricingAndLaborComponents.length).toBe(0);
    });
  });

  describe('Disable Save', () => {
    it('should disable the save button when first loaded', fakeAsync(() => {
      const fixture = TestBed.createComponent(EditAssemblyPanelComponent);
      const takeoffForm = { setErrors: () => {} };
      fixture.componentInstance.detailComponent = { takeoffForm } as any;

      jest.spyOn(takeoffForm, 'setErrors').mockImplementation();
      fixture.componentInstance.ngAfterViewInit();
      tick(101);

      expect(takeoffForm.setErrors).toHaveBeenCalled();
    }));
  });

  it('should set the selected wbs tags for selected line items', () => {
    const selectedTags = [
      {
        id: '1234',
        nodeName: 'node1',
        treeName: 'WorkBreakdown2',
        forestId: 'forest1',
        treeId: 'treeId1',
      } as WbsNodeExtended,
      {
        id: '1111',
        nodeName: 'node2',
        isSelected: true,
        treeName: 'WorkBreakdown3',
        forestId: 'forest1',
        treeId: 'treeId2',
      } as WbsNodeExtended,
      {
        id: '1115',
        nodeName: 'node2',
        isSelected: true,
        treeName: 'WorkBreakdown4',
        forestId: 'forest1',
        treeId: 'treeId3',
      } as WbsNodeExtended,
    ];
    jest.spyOn(takeoffWbsService, 'getWbsTagsForLineItems').mockReturnValue(selectedTags);

    const fixture = TestBed.createComponent(EditAssemblyPanelComponent);
    const component = fixture.componentInstance;
    component.editItem = { assemblyCategory: 'Designation' } as any;
    fixture.detectChanges();

    expect(hcuiWbsApi.setSelectedTags).toHaveBeenCalledWith(selectedTags);
  });

  describe('TruEst_DEV_ImproveWBS_TakeoffPanel enabled', () => {
    it('should use WbsSelectComponent and have title and useSuggestedTags on false when TruEst_DEV_ImproveWBS_TakeoffPanel is true', () => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        if (flag === 'TruEst_DEV_ImproveWBS_TakeoffPanel') {
          return signal(true);
        }
      });

      const fixture = TestBed.createComponent(EditAssemblyPanelComponent);
      const component = fixture.componentInstance;
      component.editItem = { assemblyCategory: 'Designation' } as any;
      fixture.detectChanges();
      const mockDirective = ngMocks.findInstances(MEPFormTemplateDirective).find((x) => x.templateName == 'details');
      ngMocks.render(mockDirective, mockDirective, new FormGroup({}));

      let wbsComponent = fixture.debugElement
        .query(By.directive(MockWbsSelectComponent))
        .injector.get(MockWbsSelectComponent);

      expect(wbsComponent.isTitleVisible).toBe(true);
      expect(wbsComponent.useSuggestedTags).toBe(false);
    });
  });
});
