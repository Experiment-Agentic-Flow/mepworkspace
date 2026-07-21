import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import * as AssemblyTakeoffAction from './assembly-takeoff.actions';
import { AssemblyTakeoffFacade } from './assembly-takeoff.facade';
import { AssemblyFacade } from '../assembly/assembly.facade';

describe('AssemblyTakeoffFacade', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      imports: [],
      providers: [AssemblyTakeoffFacade, provideMockStore({}), provideMockActions(() => actions$)],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should create', () => {
    const subject = TestBed.inject(AssemblyTakeoffFacade);
    expect(subject).toBeTruthy();
  });

  describe('takeoffAssemblyContent', () => {
    it('should dispatch the takeoffAssemblyContent action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch').mockImplementation();

      const subject = TestBed.inject(AssemblyTakeoffFacade);
      subject.takeoffAssembly('catalog', 'item-id', 'assembly-name');

      expect(dispatchSpy).toHaveBeenCalledWith(
        AssemblyTakeoffAction.takeoffAssembly({ catalog: 'catalog', itemId: 'item-id', assemblyName: 'assembly-name' })
      );
    });
  });

  describe('assemblySelectedForEdit', () => {
    it('should dispatch the AssemblyTakeoffAction.assemblySelectedForEdit action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch').mockImplementation();

      const subject = TestBed.inject(AssemblyTakeoffFacade);
      subject.assemblySelectedForEdit({} as any);

      expect(dispatchSpy).toHaveBeenCalledWith(AssemblyTakeoffAction.assemblySelectedForEdit({ assembly: {} } as any));
    });
  });

  describe('takeoffRecommendedAssembly', () => {
    it('should dispatch the takeoffRecommendedAssembly action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch').mockImplementation();

      const subject = TestBed.inject(AssemblyTakeoffFacade);
      subject.takeoffRecommendedAssembly('catalog', 'item-id', <any>{ id: '123' });

      expect(dispatchSpy).toHaveBeenCalledWith(
        AssemblyTakeoffAction.takeoffRecommendedAssembly({
          catalog: 'catalog',
          itemId: 'item-id',
          annotationGroup: <any>{ id: '123' },
        })
      );
    });
  });
});
