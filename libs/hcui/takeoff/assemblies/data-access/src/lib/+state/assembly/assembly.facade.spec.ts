import { TestBed } from '@angular/core/testing';
import { AssemblyCategory, AssemblyType } from '@hcworkspace/data-models/estimate-models';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { Actions } from '@ngrx/effects';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { Subject } from 'rxjs';
import * as AssemblyTakeoffQuery from '../assembly-takeoff.selectors';
import * as AssemblyAction from './assembly.actions';
import { AssemblyFacade } from './assembly.facade';

describe('AssemblyFacade', () => {
  let sharedGraphicalTakeoffApiMock: SharedGraphicalTakeoffApi;
  let actionsSubject: Subject<any>;

  beforeEach(() => {
    actionsSubject = new Subject<any>();
    sharedGraphicalTakeoffApiMock = MockService(SharedGraphicalTakeoffApi, {
      completeAutoTakeoff: jest.fn(),
    });

    jest.resetAllMocks();
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        AssemblyFacade,
        provideMockStore({}),
        { provide: Actions, useValue: new Actions(actionsSubject) },
        { provide: SharedGraphicalTakeoffApi, useValue: sharedGraphicalTakeoffApiMock },
      ],
    });
  });

  afterEach(() => {
    actionsSubject.complete();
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
    it('should dispatch the stageItemAddedToPreview action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch').mockImplementation();

      const subject = TestBed.inject(AssemblyFacade);
      subject.stageItemAddedToPreview();

      expect(dispatchSpy).toHaveBeenCalledWith(AssemblyAction.stageItemAddedToPreview());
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

  describe('stageItemLoading signal', () => {
    it('should be false by default', () => {
      const subject = TestBed.inject(AssemblyFacade);

      expect(subject.stageItemLoading()).toBe(false);
    });

    const setLoadingTrueAction = () => AssemblyAction.specializedStageItemSelected({ item: { id: '1' } as any });

    [
      {
        name: 'specializedStageItemSelected',
        action: () => AssemblyAction.specializedStageItemSelected({ item: { id: '1' } as any }),
        expected: true,
        startsFromTrue: false,
      },
      {
        name: 'specializedStageItemsLoaded',
        action: () => AssemblyAction.specializedStageItemsLoaded({ items: [], append: true, listId: '1' }),
        expected: false,
        startsFromTrue: true,
      },
      {
        name: 'specializedStageItemsLoadFailure',
        action: () => AssemblyAction.specializedStageItemsLoadFailure(),
        expected: false,
        startsFromTrue: true,
      },
      {
        name: 'specializedStageItemDetailsLoaded',
        action: () => AssemblyAction.specializedStageItemDetailsLoaded({ items: [] }),
        expected: false,
        startsFromTrue: true,
      },
      {
        name: 'specializedStageItemDetailsLoadFailure',
        action: () => AssemblyAction.specializedStageItemDetailsLoadFailure(),
        expected: false,
        startsFromTrue: true,
      },
      {
        name: 'specializedStageItemDeselected',
        action: () => AssemblyAction.specializedStageItemDeselected(),
        expected: false,
        startsFromTrue: true,
      },
    ].forEach(({ name, action, expected, startsFromTrue }) => {
      it(`should set stageItemLoading=${expected} on ${name}`, () => {
        const subject = TestBed.inject(AssemblyFacade);

        if (startsFromTrue) {
          actionsSubject.next(setLoadingTrueAction());
          expect(subject.stageItemLoading()).toBe(true);
        }

        actionsSubject.next(action());

        expect(subject.stageItemLoading()).toBe(expected);
      });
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

  describe('isBaseAssemblyCreated', () => {
    it('should provide the isBaseAssemblyCreated signal from state', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(AssemblyTakeoffQuery.isBaseAssemblyCreated, true);

      const subject = TestBed.inject(AssemblyFacade);

      expect(subject.isBaseAssemblyCreated()).toBe(true);
    });
  });
});
