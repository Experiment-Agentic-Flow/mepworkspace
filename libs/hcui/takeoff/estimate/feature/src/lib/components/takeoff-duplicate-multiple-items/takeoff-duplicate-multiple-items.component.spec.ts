import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WbsSelectComponent } from '@hcworkspace/hcui/wbs/feature';
import {
  DrawingSelectionComponent,
  SharedDrawingsFeatureModule,
} from '@hcworkspace/shared/estimating/drawings/feature';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { SharedUserInterfaceMepSpinnerModule, SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { EstimateTakeoffFacade, SelectedItemsSignalService } from '@hcworkspace/takeoff/estimate/data-access';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockDirective, MockModule, MockService } from 'ng-mocks';
import { TakeoffDuplicateMultipleItemsComponent } from './takeoff-duplicate-multiple-items.component';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { TakeoffWbsBuilderService } from '@hcworkspace/takeoff/orchestrator/data-access';
import { HcuiWbsApi } from '@hcworkspace/hcui/wbs/api';
import { WbsNodeExtended, WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';

describe('TakeoffDuplicateMultipleItemsComponent', () => {
  let component: TakeoffDuplicateMultipleItemsComponent;
  let fixture: ComponentFixture<TakeoffDuplicateMultipleItemsComponent>;
  let estimateTakeoffFacade: EstimateTakeoffFacade;
  let estimateApi: EstimatesApi;
  let hcuiWbsApi: HcuiWbsApi;
  let hcuiEstimatesApi: HcuiEstimatesApi;
  let selectedItemsSignalService: SelectedItemsSignalService;
  let takeoffWbsService: TakeoffWbsBuilderService;

  beforeEach(() => {
    estimateTakeoffFacade = MockService(EstimateTakeoffFacade, {
      get isDuplicatedSuccessfully() {
        return signal(null);
      },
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
      selectedTagsForMultipleDuplicate: signal<WbsNodeExtended[]>([]),
      setSelectedTagsForMultipleDuplicate: jest.fn(),
    });

    TestBed.configureTestingModule({
      declarations: [
        TakeoffDuplicateMultipleItemsComponent,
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
    fixture = TestBed.createComponent(TakeoffDuplicateMultipleItemsComponent);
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

  describe('selectedDrawingId', () => {
    it('should not set a selectedDrawingId value when visible is false', () => {
      jest
        .spyOn(selectedItemsSignalService, 'getSelectedItems')
        .mockReturnValue([{ drawingId: 'drawing_123' } as EstimateLineItem]);

      createComponent();
      fixture.componentRef.setInput('visible', false);
      fixture.detectChanges();

      expect(component.selectedDrawingId()).toBeUndefined();
    });

    it('should set selectedDrawingId to common drawing value when all the line items have the same drawing', () => {
      const lineItems = [
        { drawingId: 'drawing_123' } as EstimateLineItem,
        { drawingId: 'drawing_123' } as EstimateLineItem,
      ];
      jest.spyOn(selectedItemsSignalService, 'getSelectedItems').mockReturnValue(lineItems);

      createComponent();
      fixture.componentRef.setInput('visible', true);
      fixture.detectChanges();

      expect(component.selectedDrawingId()).toBe('drawing_123');
    });

    it('should set selectedDrawingId to multiple values when the line items have different drawings', () => {
      const lineItems = [
        { drawingId: 'drawing_123' } as EstimateLineItem,
        { drawingId: 'drawing_456' } as EstimateLineItem,
      ];
      const multipleValues = 'Multiple Values';
      jest.spyOn(selectedItemsSignalService, 'getSelectedItems').mockReturnValue(lineItems);
      createComponent();

      fixture.componentRef.setInput('visible', true);
      fixture.detectChanges();

      expect(component.selectedDrawingId()).toBe(multipleValues);
    });
  });

  describe('constructor', () => {
    it('should call close popup when is duplicate successfully', () => {
      const isDuplicatedSuccessfully = signal(false);
      jest.spyOn(estimateTakeoffFacade, 'isDuplicatedSuccessfully').mockImplementation(isDuplicatedSuccessfully);

      createComponent();

      const spy = jest.spyOn(component.isPopUpOpen, 'emit');

      isDuplicatedSuccessfully.set(true);

      fixture.detectChanges();

      expect(spy).toHaveBeenCalledWith(false);
    });

    it('should emit duplicationSuccess when is duplicate successfully', () => {
      const isDuplicatedSuccessfully = signal(false);
      jest.spyOn(estimateTakeoffFacade, 'isDuplicatedSuccessfully').mockImplementation(isDuplicatedSuccessfully);

      createComponent();

      const spy = jest.spyOn(component.duplicationSuccess, 'emit');
      isDuplicatedSuccessfully.set(true);

      fixture.detectChanges();

      expect(spy).toHaveBeenCalled();
    });

    it('should set isBusy to false when is duplicate successfully', () => {
      const isDuplicatedSuccessfully = signal(false);
      jest.spyOn(estimateTakeoffFacade, 'isDuplicatedSuccessfully').mockImplementation(isDuplicatedSuccessfully);

      createComponent();

      isDuplicatedSuccessfully.set(true);
      component.isBusy = true;
      fixture.detectChanges();

      expect(component.isBusy).toBe(false);
    });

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
      const selectedNodesExtended = [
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
      jest.spyOn(takeoffWbsService, 'getWbsTagsForLineItems').mockReturnValue(selectedNodesExtended);

      createComponent({ visible: true });

      expect(hcuiWbsApi.setSelectedTagsForMultipleDuplicate).toHaveBeenCalledWith(selectedNodesExtended);
    });

    it('should not set the selected wbs tags for selected line items when isVisible=false', () => {
      const selectedNodesExtended = [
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
      jest.spyOn(takeoffWbsService, 'getWbsTagsForLineItems').mockReturnValue(selectedNodesExtended);

      createComponent();

      expect(hcuiWbsApi.setSelectedTagsForMultipleDuplicate).not.toHaveBeenCalled();
    });
  });

  describe('onClosePopUp', () => {
    it('should close popup', () => {
      createComponent();
      const spy = jest.spyOn(component.isPopUpOpen, 'emit');

      component.closePopUp();

      expect(spy).toHaveBeenCalledWith(false);
    });
  });

  describe('onSubmit', () => {
    it('should set the wbs properties for the selected line items', () => {
      const selectedNodesExtended = [
        {
          id: '1234',
          nodeName: 'node1',
          treeName: 'WorkBreakdown2',
          treeId: 'treeId1',
        },
        {
          isSelected: true,
          treeName: 'WorkBreakdown3',
          treeId: 'treeId2',
        },
        {
          id: 'Multiple Values',
          nodeName: 'Multiple Values',
          isSelected: true,
          treeName: 'WorkBreakdown4',
          treeId: 'treeId3',
        },
      ] as WbsNodeExtended[];
      jest.spyOn(hcuiWbsApi, 'selectedTagsForMultipleDuplicate').mockReturnValue(selectedNodesExtended);

      const selectedItems = [
        { id: '1', quantity: 10 } as EstimateLineItem,
        { id: '2', quantity: 20 } as EstimateLineItem,
      ];
      jest.spyOn(selectedItemsSignalService, 'getSelectedItems').mockReturnValue(selectedItems);

      createComponent();

      component.onSubmit();

      expect(takeoffWbsService.setWbsPropertiesForLineItem).toHaveBeenCalledWith(
        selectedItems[0],
        selectedNodesExtended
      );
      expect(takeoffWbsService.setWbsPropertiesForLineItem).toHaveBeenCalledWith(
        selectedItems[1],
        selectedNodesExtended
      );
    });

    it('should call estimateTakeoffFacade.duplicateEstimateLineItems', () => {
      // Arrange
      createComponent();
      jest.spyOn(estimateApi, 'selectedEstimateId').mockImplementation(signal('estimate_123'));
      jest.spyOn(selectedItemsSignalService, 'getSelectedItems').mockReturnValue([
        { id: '1', quantity: 10 },
        { id: '2', quantity: 20 },
      ] as EstimateLineItem[]);

      // Act
      component.onSubmit();

      // Assert
      expect(estimateTakeoffFacade.duplicateEstimateLineItems).toHaveBeenLastCalledWith('estimate_123', [
        { id: '1', quantity: 10 },
        { id: '2', quantity: 20 },
      ]);
    });

    it('should set isBusy to true', () => {
      createComponent();

      component.isBusy = false;
      fixture.detectChanges();
      component.onSubmit();

      expect(component.isBusy).toBe(true);
    });
  });

  describe('onDrawingSelectionChanged', () => {
    it('should set the selectedDrawingId to all selectedItems', () => {
      const selectedItems = [
        { drawingId: 'drawing_1' } as EstimateLineItem,
        { drawingId: 'drawing_2' } as EstimateLineItem,
        { drawingId: 'drawing_3' } as EstimateLineItem,
      ];
      jest.spyOn(selectedItemsSignalService, 'getSelectedItems').mockReturnValue(selectedItems);

      createComponent();
      const drawing = { id: 'drawing_123' } as Drawing;

      component.onDrawingSelectionChanged(drawing);

      expect(selectedItemsSignalService.getSelectedItems).toHaveBeenCalled();
      selectedItems.forEach((item) => {
        expect(item.drawingId).toBe('drawing_123');
      });
    });
  });
});
