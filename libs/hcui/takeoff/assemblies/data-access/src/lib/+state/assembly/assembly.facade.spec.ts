import { TestBed } from '@angular/core/testing';
import { AssemblyCategory, AssemblyType } from '@hcworkspace/data-models/estimate-models';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import * as AssemblyTakeoffQuery from '../assembly-takeoff.selectors';
import * as AssemblyAction from './assembly.actions';
import { AssemblyFacade } from './assembly.facade';

describe('AssemblyFacade', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [AssemblyFacade, provideMockStore({})],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should create', () => {
    const subject = TestBed.inject(AssemblyFacade);
    expect(subject).toBeTruthy();
  });

  describe('assemblyType$', () => {
    it('should provide the current assembly type from state', () => {
      const expectedAssemblyType = AssemblyType.LengthAndCount;
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(AssemblyTakeoffQuery.getAssemblyType, expectedAssemblyType);

      const subject = TestBed.inject(AssemblyFacade);
      let actualAssemblyType;
      subject.assemblyType$.subscribe((assemblyType) => (actualAssemblyType = assemblyType));

      expect(actualAssemblyType).toEqual(expectedAssemblyType);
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

      expect(dispatchSpy).toHaveBeenCalledWith(AssemblyAction.takeoffEdited({ drawingId: undefined }));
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
});
