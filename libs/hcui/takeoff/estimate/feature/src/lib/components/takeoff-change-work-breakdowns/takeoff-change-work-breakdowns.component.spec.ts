import { signal, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { HcuiWbsApi } from '@hcworkspace/hcui/wbs/api';
import { WbsSelectComponent } from '@hcworkspace/hcui/wbs/feature';
import { WbsNodeExtended, WbsUpdate, WbsUpdateAction, WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import {
  DrawingSelectionComponent,
  SharedDrawingsFeatureModule,
} from '@hcworkspace/shared/estimating/drawings/feature';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { SharedUserInterfaceMepSpinnerModule, SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { EstimateTakeoffFacade, SelectedItemsSignalService } from '@hcworkspace/takeoff/estimate/data-access';
import { TakeoffWbsBuilderService } from '@hcworkspace/takeoff/orchestrator/data-access';
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent, MockDirective, MockModule, MockService } from 'ng-mocks';
import { TakeoffChangeWorkBreakdownsComponent } from './takeoff-change-work-breakdowns.component';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';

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
      get isWbsUpdatedSuccessfully() {
        return signal(false);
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
        provideZoneChangeDetection(),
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
    it('should call updateEstimateLineItemsWbs when onSubmit is called', () => {
      const estimateId = '123';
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
      const selectedItems = [
        { id: '1', quantity: 10 } as EstimateLineItem,
        { id: '2', quantity: 20 } as EstimateLineItem,
      ];

      const wbsUpdateRequest: WbsUpdate = {
        estimateId: estimateId,
        lineIds: ['line1', 'line2', 'line3'],
        workBreakdown1: { value: 'WBS1', action: WbsUpdateAction.Set },
        workBreakdown2: { value: 'WBS2', action: WbsUpdateAction.Set },
        workBreakdown3: { value: 'WBS3', action: WbsUpdateAction.Set },
        workBreakdown4: { value: 'WBS4', action: WbsUpdateAction.Set },
      };

      jest.spyOn(estimateApi, 'selectedEstimateId').mockReturnValue(estimateId);
      jest.spyOn(selectedItemsSignalService, 'getSelectedItems').mockReturnValue(selectedItems);
      jest.spyOn(hcuiWbsApi, 'selectedTags').mockReturnValue(selectedTags);

      jest.spyOn(takeoffWbsService, 'setWbsDataForUpdate').mockReturnValue(wbsUpdateRequest);

      createComponent();
      component.onSubmit();

      expect(takeoffWbsService.setWbsDataForUpdate).toHaveBeenCalledWith(estimateId, selectedItems, selectedTags);
      expect(estimateTakeoffFacade.updateEstimateLineItemsWbs).toHaveBeenCalledWith(wbsUpdateRequest);
      expect(component.isBusy).toBeTruthy();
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
      createComponent();

      // Create a mock form with a valueChanges observable
      const valueChangesSpy = jest.fn();
      const mockForm = {
        valueChanges: {
          pipe: jest.fn().mockReturnValue({
            subscribe: (fn) => {
              valueChangesSpy.mockImplementation(fn);
              return { unsubscribe: jest.fn() };
            },
          }),
        },
        dirty: true,
      };

      component.wbsSelectComponent = {
        form: jest.fn().mockReturnValue(mockForm),
      } as any;

      component.hasWbsChanges.set(false);
      component['trackFormWbsChanges']();
      fixture.componentRef.setInput('visible', true);
      expect(mockForm.valueChanges.pipe).toHaveBeenCalled();

      // Simulate form value change
      valueChangesSpy();

      expect(component.hasWbsChanges()).toBe(true);
    });
  });

  it('should emit wbsUpdateSuccess and close popup when isWbsUpdatedSuccessfully becomes true', () => {
    const isWbsUpdatedSuccessfully = signal(false);
    jest.spyOn(estimateTakeoffFacade, 'isWbsUpdatedSuccessfully').mockImplementation(isWbsUpdatedSuccessfully);

    createComponent();
    jest.spyOn(component.wbsUpdateSuccess, 'emit');
    jest.spyOn(component.isPopUpOpen, 'emit');

    expect(component.isBusy).toBeFalsy();
    component.isBusy = true;
    fixture.componentRef.setInput('visible', true);
    isWbsUpdatedSuccessfully.set(true);
    fixture.detectChanges();

    expect(component.wbsUpdateSuccess.emit).toHaveBeenCalledWith(true);
    expect(component.isPopUpOpen.emit).toHaveBeenCalledWith(false);
    expect(component.isBusy).toBeFalsy();
  });
});
