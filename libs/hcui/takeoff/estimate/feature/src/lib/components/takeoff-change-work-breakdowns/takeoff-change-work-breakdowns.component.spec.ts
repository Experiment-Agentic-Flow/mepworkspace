import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { HcuiWbsApi } from '@hcworkspace/hcui/wbs/api';
import { WbsSelectComponent } from '@hcworkspace/hcui/wbs/feature';
import { WbsNodeExtended, WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import {
  DrawingSelectionComponent,
  SharedDrawingsFeatureModule,
} from '@hcworkspace/shared/estimating/drawings/feature';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { SharedUserInterfaceMepSpinnerModule, SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { EstimateTakeoffFacade, SelectedItemsSignalService } from '@hcworkspace/takeoff/estimate/data-access';
import { TakeoffWbsBuilderService } from '@hcworkspace/takeoff/orchestrator/data-access';
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockDirective, MockModule, MockService } from 'ng-mocks';
import { TakeoffChangeWorkBreakdownsComponent } from './takeoff-change-work-breakdowns.component';

describe('TakeoffChangeWorkBreakdownsComponent', () => {
  let component: TakeoffChangeWorkBreakdownsComponent;
  let fixture: ComponentFixture<TakeoffChangeWorkBreakdownsComponent>;
  let estimateTakeoffFacade: EstimateTakeoffFacade;
  let estimateApi: EstimatesApi;
  let hcuiWbsApi: HcuiWbsApi;
  let hcuiEstimatesApi: HcuiEstimatesApi;
  let selectedItemsSignalService: SelectedItemsSignalService;
  let takeoffWbsService: TakeoffWbsBuilderService;

  beforeEach(() => {
    estimateTakeoffFacade = MockService(EstimateTakeoffFacade, {
      get isLineItemError() {
        return signal(null);
      },
    });
    spyOnAllFunctions(estimateTakeoffFacade);

    estimateApi = MockService(EstimatesApi, {
      get selectedEstimateId() {
        return signal(null);
      },
    });
    spyOnAllFunctions(estimateApi);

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

    TestBed.configureTestingModule({
      declarations: [
        TakeoffChangeWorkBreakdownsComponent,
        MockDirective(SpinnerDirective),
        MockComponent(WbsSelectComponent),
        MockComponent(DrawingSelectionComponent),
      ],
      imports: [
        TranslocoModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        MockModule(SharedUserInterfaceMepSpinnerModule),
        MockModule(SharedDrawingsFeatureModule),
      ],
      providers: [
        { provide: TRANSLOCO_SCOPE, useValue: 'estimateTakeoffFeature' },
        { provide: EstimateTakeoffFacade, useValue: estimateTakeoffFacade },
        { provide: EstimatesApi, useValue: estimateApi },
        { provide: SelectedItemsSignalService, useValue: selectedItemsSignalService },
        { provide: HcuiEstimatesApi, useValue: hcuiEstimatesApi },
        { provide: TakeoffWbsBuilderService, useValue: takeoffWbsService },
        { provide: HcuiWbsApi, useValue: hcuiWbsApi },
      ],
    }).compileComponents();
  });

  function createComponent(inputs: { visible?: boolean } = {}) {
    fixture = TestBed.createComponent(TakeoffChangeWorkBreakdownsComponent);
    component = fixture.componentInstance;
    if (inputs.visible !== undefined) {
      fixture.componentRef.setInput('visible', inputs.visible);
    }
    fixture.detectChanges();
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  describe('closePopUp', () => {
    it('should emit isPopUpOpen as false', () => {
      createComponent();
      jest.spyOn(component.isPopUpOpen, 'emit');
      component.closePopUp();
      expect(component.isPopUpOpen.emit).toHaveBeenCalledWith(false);
    });
  });

  describe('onSubmit', () => {
    it('should close the popup', () => {
      createComponent();
      jest.spyOn(component.isPopUpOpen, 'emit');
      component.onSubmit();
      expect(component.isPopUpOpen.emit).toHaveBeenCalledWith(false);
    });
  });

  describe('constructor', () => {
    it('should reset correctly after failure', () => {
      const isLineItemError = signal(false);
      jest.spyOn(estimateTakeoffFacade, 'isLineItemError').mockImplementation(isLineItemError);
      let emits = [];

      createComponent();

      isLineItemError.set(true);
      fixture.detectChanges();
      emits.push(component.isLineItemError().valueOf());

      isLineItemError.set(false);
      fixture.detectChanges();
      emits.push(component.isLineItemError().valueOf());

      expect(emits).toHaveLength(2);
      expect(emits[0]).toBeTruthy();
      expect(emits[1]).toBeFalsy();
    });

    it('should set the selected wbs tags for selected line items when isVisible', () => {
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

      createComponent({ visible: true });

      expect(hcuiWbsApi.setSelectedTags).toHaveBeenCalledWith(selectedTags);
    });

    it('should not set the selected wbs tags for selected line items when isVisible=false', () => {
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

      createComponent();

      expect(hcuiWbsApi.setSelectedTags).not.toHaveBeenCalled();
    });

    it('should disable save button every time the change wbs dialog is opened', () => {
      createComponent({ visible: false });
      component.hasWbsChanges.set(true);
      expect(component.hasWbsChanges()).toBeTruthy();

      fixture.componentRef.setInput('visible', true);
      fixture.detectChanges();

      expect(component.hasWbsChanges()).toBeFalsy();
    });

    it('should update hasWbsChanges when the user changes a value and the form is marked as dirty', () => {
      // Setup mock form with valueChanges that we can trigger
      let valueChangesCallback: Function;
      const mockForm = {
        valueChanges: {
          pipe: jest.fn(() => ({
            subscribe: jest.fn((callback) => {
              valueChangesCallback = callback;
              return { unsubscribe: jest.fn() };
            }),
          })),
        },
        dirty: true,
      };

      createComponent({ visible: false });
      component.wbsSelectComponent = {
        form: () => mockForm,
      } as any;
      component.hasWbsChanges.set(false);
      expect(component.hasWbsChanges()).toBeFalsy();

      fixture.componentRef.setInput('visible', true);
      fixture.detectChanges();

      valueChangesCallback(); // Simulate form value change

      expect(component.hasWbsChanges()).toBeTruthy();
    });
  });
});
