import { TestBed } from '@angular/core/testing';
import { AssemblyCategory, AssemblyType } from '@hcworkspace/data-models/estimate-models';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import * as AssemblyTakeoffQuery from '../assembly-takeoff.selectors';
import * as AssemblyAction from './assembly.actions';
import { AssemblyFacade } from './assembly.facade';

describe('AssemblyFacade', () => {
  let sharedGraphicalTakeoffApiMock: SharedGraphicalTakeoffApi;

  beforeEach(() => {

    sharedGraphicalTakeoffApiMock = MockService(SharedGraphicalTakeoffApi,{
      completeAutoTakeoff: jest.fn(),
    });

    jest.resetAllMocks();
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        AssemblyFacade,
        provideMockStore({}),
        { provide: SharedGraphicalTakeoffApi, useValue: sharedGraphicalTakeoffApiMock },
      ],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should create', () => {
    const subject = TestBed.inject(AssemblyFacade);
    expect(subject).toBeTruthy();
  });

  describe('assemblyType', () => {
    it('should provide the current assembly type from state as observable and signal', () => {
      const expectedAssemblyType = AssemblyType.LengthAndCount;
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(AssemblyTakeoffQuery.getAssemblyType, expectedAssemblyType);

      const subject = TestBed.inject(AssemblyFacade);
      let actualAssemblyType;
      subject.assemblyType$.subscribe((assemblyType) => (actualAssemblyType = assemblyType));
      const actualAssemblyTypeFromSignal = subject.assemblyType();

      expect(actualAssemblyType).toEqual(expectedAssemblyType);
      expect(actualAssemblyTypeFromSignal).toEqual(expectedAssemblyType);
    });
  });

  describe('isAssemblyDefinitionChanged$', () => {
    it('should provide the assembly changed flag', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(AssemblyTakeoffQuery.getIsAssemblyDefinitionChanged, true);

      const subject = TestBed.inject(AssemblyFacade);
      var actualChanged;
      subject.isAssemblyDefinitionChanged$.subscribe((changed) => (actualChanged = changed));

      expect(actualChanged).toBeTruthy();
    });
  });

  describe('hasUnsavedChanged$', () => {
    it('should provide the assembly changed flag', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(AssemblyTakeoffQuery.getHasUnsavedChanges, true);

      const subject = TestBed.inject(AssemblyFacade);
      var actualChanges;
      subject.hasUnsavedChanges$.subscribe((changes) => (actualChanges = changes));

      expect(actualChanges).toBeTruthy();
    });
  });

  describe('assemblySelectedForTakeoff', () => {
    it('should dispatch the assemblySelectedForTakeoff action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch').mockImplementation();

      const subject = TestBed.inject(AssemblyFacade);
      subject.assemblySelectedForTakeoff('catalog', 'item-id', 'assembly-name', AssemblyCategory.Designation);

      expect(dispatchSpy).toHaveBeenCalledWith(
        AssemblyAction.assemblySelected({
          catalog: 'catalog',
          itemId: 'item-id',
          assemblyName: 'assembly-name',
          assemblyCategory: AssemblyCategory.Designation,
        })
      );
    });

    it('should dispatch the assemblySelectedForTakeoff action with listId when provided', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch').mockImplementation();

      const subject = TestBed.inject(AssemblyFacade);
      subject.assemblySelectedForTakeoff(
        'catalog',
        'item-id',
        'assembly-name',
        AssemblyCategory.SpecializedBase,
        'list-1'
      );

      expect(dispatchSpy).toHaveBeenCalledWith(
        AssemblyAction.assemblySelected({
          catalog: 'catalog',
          itemId: 'item-id',
          assemblyName: 'assembly-name',
          assemblyCategory: AssemblyCategory.SpecializedBase,
          listId: 'list-1',
        })
      );
    });
  });

  describe('countChanged', () => {
    it('should dispatch the assemblyCountChanged action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch').mockImplementation();

      const subject = TestBed.inject(AssemblyFacade);
      subject.countChanged(123);

      expect(dispatchSpy).toHaveBeenCalledWith(AssemblyAction.assemblyCountChanged({ count: 123 }));
    });
  });

  describe('lengthChanged', () => {
    it('should dispatch the assemblyLengthChanged action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch').mockImplementation();

      const subject = TestBed.inject(AssemblyFacade);
      subject.lengthChanged(111);

      expect(dispatchSpy).toHaveBeenCalledWith(AssemblyAction.assemblyLengthChanged({ length: 111 }));
    });
  });

  describe('takeoffCommitted', () => {
    it('should dispatch the takeoff committed action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch').mockImplementation();

      const subject = TestBed.inject(AssemblyFacade);
      subject.takeoffCommitted();

      expect(dispatchSpy).toHaveBeenCalledWith(AssemblyAction.takeoffCommitted());
    });
  });

  describe('takeoffEdited', () => {
    it('should dispatch the takeoff save changes action with drawingId', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch').mockImplementation();
      const testDrawingId = 'test-drawing-id';

      const subject = TestBed.inject(AssemblyFacade);
      subject.takeoffEdited(testDrawingId);

      expect(dispatchSpy).toHaveBeenCalledWith(AssemblyAction.takeoffEdited({ drawingId: testDrawingId }));
    });

    it('should dispatch the takeoff save changes action without drawingId', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch').mockImplementation();

      const subject = TestBed.inject(AssemblyFacade);
      subject.takeoffEdited(undefined);

      expect(dispatchSpy).toHaveBeenCalledWith(AssemblyAction.takeoffEdited({ drawingId: undefined as any }));
    });
  });

  describe('parallelRunsChanged', () => {
    it('should dispatch the assemblyParallelRunsChanged action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch').mockImplementation();

      const subject = TestBed.inject(AssemblyFacade);
      subject.parallelRunsChanged(5);

      expect(dispatchSpy).toHaveBeenCalledWith(AssemblyAction.assemblyParallelRunsChanged({ parallelRuns: 5 }));
    });
  });

  describe('specializedAssemblyDescriptionChanged', () => {
    it('should dispatch the specializedAssemblyDescriptionChanged action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch').mockImplementation();

      const subject = TestBed.inject(AssemblyFacade);
      subject.specializedAssemblyDescriptionChanged('My description');

      expect(dispatchSpy).toHaveBeenCalledWith(
        AssemblyAction.specializedAssemblyDescriptionChanged({ description: 'My description' })
      );
    });
  });

  describe('specializedStageItemSelected', () => {
    it('should dispatch the specializedStageItemSelected action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch').mockImplementation();
      const item = { id: 'stage-1', description: 'Stage item' } as any;

      const subject = TestBed.inject(AssemblyFacade);
      subject.specializedStageItemSelected(item);

      expect(dispatchSpy).toHaveBeenCalledWith(AssemblyAction.specializedStageItemSelected({ item }));
    });
  });

  describe('specializedStageItemDeselected', () => {
    it('should dispatch the specializedStageItemDeselected action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch').mockImplementation();

      const subject = TestBed.inject(AssemblyFacade);
      subject.specializedStageItemDeselected();

      expect(dispatchSpy).toHaveBeenCalledWith(AssemblyAction.specializedStageItemDeselected());
    });
  });

  describe('assemblyCategoryChanged', () => {
    it('should dispatch the assemblyCategoryChanged action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch').mockImplementation();

      const subject = TestBed.inject(AssemblyFacade);
      subject.assemblyCategoryChanged(AssemblyCategory.SpecializedAccessories);

      expect(dispatchSpy).toHaveBeenCalledWith(
        AssemblyAction.assemblyCategoryChanged({ category: AssemblyCategory.SpecializedAccessories })
      );
    });
  });

  describe('stageCountChanged', () => {
    it('should dispatch the stageCountChanged action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch').mockImplementation();

      const subject = TestBed.inject(AssemblyFacade);
      subject.stageCountChanged(5);

      expect(dispatchSpy).toHaveBeenCalledWith(AssemblyAction.stageCountChanged({ count: 5 }));
    });
  });

  describe('stageLengthChanged', () => {
    it('should dispatch the stageLengthChanged action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch').mockImplementation();

      const subject = TestBed.inject(AssemblyFacade);
      subject.stageLengthChanged(10.5);

      expect(dispatchSpy).toHaveBeenCalledWith(AssemblyAction.stageLengthChanged({ length: 10.5 }));
    });
  });

  describe('numberOfRunsChanged', () => {
    it('should dispatch the numberOfRunsChanged action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch').mockImplementation();

      const subject = TestBed.inject(AssemblyFacade);
      subject.numberOfRunsChanged(3);

      expect(dispatchSpy).toHaveBeenCalledWith(AssemblyAction.numberOfRunsChanged({ numberOfRuns: 3 }));
    });
  });

  describe('lengthMultiplierChanged', () => {
    it('should dispatch the lengthMultiplierChanged action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch').mockImplementation();

      const subject = TestBed.inject(AssemblyFacade);
      subject.lengthMultiplierChanged(2.5);

      expect(dispatchSpy).toHaveBeenCalledWith(AssemblyAction.lengthMultiplierChanged({ lengthMultiplier: 2.5 }));
    });
  });

  describe('lengthAdditionChanged', () => {
    it('should dispatch the lengthAdditionChanged action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch').mockImplementation();

      const subject = TestBed.inject(AssemblyFacade);
      subject.lengthAdditionChanged(12.75);

      expect(dispatchSpy).toHaveBeenCalledWith(AssemblyAction.lengthAdditionChanged({ lengthAddition: 12.75 }));
    });
  });

  describe('stageItemAddedToPreview', () => {
    it('should dispatch the stageItemAddedToPreview action with itemId, totalPrice and totalLabor', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch').mockImplementation();

      const subject = TestBed.inject(AssemblyFacade);
      subject.stageItemAddedToPreview('item-1', 100, 50);

      expect(dispatchSpy).toHaveBeenCalledWith(
        AssemblyAction.stageItemAddedToPreview({ itemId: 'item-1', totalPrice: 100, totalLabor: 50 })
      );
    });

    it('should dispatch the stageItemAddedToPreview action with undefined totals when omitted', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch').mockImplementation();

      const subject = TestBed.inject(AssemblyFacade);
      subject.stageItemAddedToPreview('item-1');

      expect(dispatchSpy).toHaveBeenCalledWith(
        AssemblyAction.stageItemAddedToPreview({ itemId: 'item-1', totalPrice: undefined, totalLabor: undefined })
      );
    });
  });

  describe('previewAssemblyItems', () => {
    it('should provide the preview assembly items signal from state', () => {
      const previewItems = <any>[{ assemblyItemId: 'item-1' }];
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(AssemblyTakeoffQuery.getPreviewAssemblyItems, previewItems);

      const subject = TestBed.inject(AssemblyFacade);

      expect(subject.previewAssemblyItems()).toEqual(previewItems);
    });
  });

  describe('specializedItems', () => {
    it('should provide the specialized items signal from state', () => {
      const specializedItems = <any>[
        { id: 'item-1', description: 'Item 1', contentType: 'Item' },
        { id: 'item-2', description: 'Item 2', contentType: 'Item' },
      ];
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(AssemblyTakeoffQuery.getSpecializedItems, specializedItems);

      const subject = TestBed.inject(AssemblyFacade);

      expect(subject.specializedItems()).toEqual(specializedItems);
    });
  });

  describe('selectedStageItem', () => {
    it('should provide the selected stage item signal from state', () => {
      const selectedItem = <any>{ id: 'stage-1', description: 'Stage Item', contentType: 'List' };
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(AssemblyTakeoffQuery.getSelectedStageItem, selectedItem);

      const subject = TestBed.inject(AssemblyFacade);

      expect(subject.selectedStageItem()).toEqual(selectedItem);
    });

    it('should provide undefined when no stage item is selected', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(AssemblyTakeoffQuery.getSelectedStageItem, undefined);

      const subject = TestBed.inject(AssemblyFacade);

      expect(subject.selectedStageItem()).toBeUndefined();
    });
  });

  describe('previewTotalPrice', () => {
    it('should provide the preview total price signal from state', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(AssemblyTakeoffQuery.getPreviewTotalPrice, 123.45);

      const subject = TestBed.inject(AssemblyFacade);

      expect(subject.previewTotalPrice()).toEqual(123.45);
    });
  });

  describe('previewTotalLabor', () => {
    it('should provide the preview total labor signal from state', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(AssemblyTakeoffQuery.getPreviewTotalLabor, 5.5);

      const subject = TestBed.inject(AssemblyFacade);

      expect(subject.previewTotalLabor()).toEqual(5.5);
    });
  });

  describe('assemblyLength signal', () => {
    it('should provide the assembly length signal from state', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(AssemblyTakeoffQuery.getAssemblyLength, 42);

      const subject = TestBed.inject(AssemblyFacade);

      expect(subject.assemblyLength()).toEqual(42);
    });
  });

  describe('baseAssemblyLength signal', () => {
    it('should provide the base assembly length signal from state', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(AssemblyTakeoffQuery.getBaseAssemblyLength, 75);

      const subject = TestBed.inject(AssemblyFacade);

      expect(subject.baseAssemblyLength()).toEqual(75);
    });
  });

  describe('assemblyLengthMultiplier signal', () => {
    it('should provide the assembly length multiplier signal from state', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(AssemblyTakeoffQuery.getAssemblyLengthMultiplier, 1.25);

      const subject = TestBed.inject(AssemblyFacade);

      expect(subject.assemblyLengthMultiplier()).toEqual(1.25);
    });
  });

  describe('assemblyLengthAddition signal', () => {
    it('should provide the assembly length addition signal from state', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(AssemblyTakeoffQuery.getAssemblyLengthAddition, 8.5);

      const subject = TestBed.inject(AssemblyFacade);

      expect(subject.assemblyLengthAddition()).toEqual(8.5);
    });
  });

  describe('assemblyKey$', () => {
    it('should provide the current assembly key from state', () => {
      const expectedAssemblyKey = 'assembly-key-1';
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(AssemblyTakeoffQuery.getAssemblyKey, expectedAssemblyKey);

      const subject = TestBed.inject(AssemblyFacade);
      let actualAssemblyKey;
      subject.assemblyKey$.subscribe((assemblyKey) => (actualAssemblyKey = assemblyKey));

      expect(actualAssemblyKey).toEqual(expectedAssemblyKey);
    });
  });

  describe('specialized stage item signals', () => {
    it('should provide specialized accessories items from state', () => {
      const storeMock = TestBed.inject(MockStore);
      const accessories = [{ id: 'a-1' }] as any;
      storeMock.overrideSelector(AssemblyTakeoffQuery.getSpecializedAccessoriesItems, accessories);

      const subject = TestBed.inject(AssemblyFacade);

      expect(subject.specializedAccessoriesItems()).toEqual(accessories);
    });

    it('should provide specialized wiring items from state', () => {
      const storeMock = TestBed.inject(MockStore);
      const wiring = [{ id: 'w-1' }] as any;
      storeMock.overrideSelector(AssemblyTakeoffQuery.getSpecializedWiringItems, wiring);

      const subject = TestBed.inject(AssemblyFacade);

      expect(subject.specializedWiringItems()).toEqual(wiring);
    });
  });

  describe('assemblyCategory signal', () => {
    it('should provide the assembly category signal from state', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(AssemblyTakeoffQuery.getAssemblyCategory, AssemblyCategory.SpecializedAccessories);

      const subject = TestBed.inject(AssemblyFacade);

      expect(subject.assemblyCategory()).toEqual(AssemblyCategory.SpecializedAccessories);
    });
  });

  describe('commitDesignationTakeoff', () => {
    it('should dispatch the designationDrawAndCommit action with resultsToDraw, itemId and name', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch').mockImplementation();
      const resultsToDraw = { drawingId: 'drawing-1' } as any;

      const subject = TestBed.inject(AssemblyFacade);
      subject.commitDesignationTakeoff(resultsToDraw, 'item-1', 'my-assembly');

      expect(dispatchSpy).toHaveBeenCalledWith(
        AssemblyAction.designationDrawAndCommit({ resultsToDraw, itemId: 'item-1', name: 'my-assembly' })
      );
    });
  });

  describe('notifyDesignationCommitCompleted', () => {
    it('should call completeAutoTakeoff on the shared graphical takeoff api', () => {
      const subject = TestBed.inject(AssemblyFacade);
      subject.notifyDesignationCommitCompleted();

      expect(sharedGraphicalTakeoffApiMock.completeAutoTakeoff).toHaveBeenCalledTimes(1);
    });
  });

  describe('selectedStageHeader', () => {
    it('should provide the selected stage header signal from state', () => {
      const storeMock = TestBed.inject(MockStore);
      const header = { headerKey: 'key-1', totalPrice: 100 } as any;
      storeMock.overrideSelector(AssemblyTakeoffQuery.getSelectedStageHeader, header);

      const subject = TestBed.inject(AssemblyFacade);

      expect(subject.selectedStageHeader()).toEqual(header);
    });

    it('should return undefined when no stage header is selected', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(AssemblyTakeoffQuery.getSelectedStageHeader, undefined);

      const subject = TestBed.inject(AssemblyFacade);

      expect(subject.selectedStageHeader()).toBeUndefined();
    });
  });

  describe('selectedStageHeaderKey', () => {
    it('should provide the selected stage header key signal from state', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(AssemblyTakeoffQuery.getSelectedStageHeaderKey, 'stage-header-1');

      const subject = TestBed.inject(AssemblyFacade);

      expect(subject.selectedStageHeaderKey()).toEqual('stage-header-1');
    });

    it('should return undefined when no stage header key exists', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(AssemblyTakeoffQuery.getSelectedStageHeaderKey, undefined);

      const subject = TestBed.inject(AssemblyFacade);

      expect(subject.selectedStageHeaderKey()).toBeUndefined();
    });
  });
});
