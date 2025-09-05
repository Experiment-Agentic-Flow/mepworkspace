import { TestBed } from '@angular/core/testing';
import { AssemblyCategory, AssemblyType } from '@hcworkspace/data-models/estimate-models';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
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
    it('should dispatch the takeoff committed action with no annotation groups', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch').mockImplementation();

      const subject = TestBed.inject(AssemblyFacade);
      subject.takeoffCommitted();

      expect(dispatchSpy).toHaveBeenCalledWith(AssemblyAction.takeoffCommitted({ annotationGroups: undefined }));
    });

    it('should dispatch the takeoff committed action with annotation groups', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch').mockImplementation();
      const mockAnnotationGroups = [{ id: '123', annotations: [] } as AnnotationGroup];

      const subject = TestBed.inject(AssemblyFacade);
      subject.takeoffCommitted(mockAnnotationGroups);

      expect(dispatchSpy).toHaveBeenCalledWith(
        AssemblyAction.takeoffCommitted({ annotationGroups: mockAnnotationGroups })
      );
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
});
