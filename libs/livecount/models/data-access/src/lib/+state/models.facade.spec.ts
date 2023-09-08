import { TestBed } from '@angular/core/testing';
import { ReplaySubject } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ModelsFacade } from './models.facade';
import * as ModelsSelector from './models.selectors';
import * as ModelsAction from './models.actions';
import { Model3D, PsetParams } from '@hcworkspace/livecount/models/model';
import { ModelsQuery } from './models.selectors';

describe('ModelsFacade', () => {
  let actions$ = new ReplaySubject(1);

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [ModelsFacade, provideMockStore({}), provideMockActions(() => actions$)],
    });
  });
  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('allModels$', () => {
    it('should fetch the models list from state', () => {
      const expectedModelDetails: Model3D[] = [
        {
          id: 'id1',
          name: '3DModel1',
          thumbnailPath: 'model.png',
          status: '1',
          createdDate: '21/06/23',
          estimateId: 'estimateid',
        },
      ];
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(ModelsSelector.ModelsQuery.getAllModels, expectedModelDetails);
      const subject = TestBed.inject(ModelsFacade);
      let actualModelDetails;
      subject.models$.subscribe((models) => (actualModelDetails = models));

      expect(actualModelDetails).toEqual(expectedModelDetails);
    });
  });
  describe('modelsLoaded$', () => {
    it('should fetch the models load status from state', () => {
      const expectedModelstatus = true;
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(ModelsSelector.ModelsQuery.getModelsLoaded, expectedModelstatus);
      const subject = TestBed.inject(ModelsFacade);
      let actualModelstatus;
      subject.modelsLoaded$.subscribe((status) => (actualModelstatus = status));

      expect(actualModelstatus).toEqual(expectedModelstatus);
    });
  });

  describe('loadestimateModels', () => {
    it('should dispatch a loadModels action', () => {
      const storeMock = TestBed.inject(MockStore);
      const estimateId = 'estimateId';
      const dispatchSpy = spyOn(storeMock, 'dispatch');
      storeMock.overrideSelector(ModelsQuery.getAllModels, [
        {
          estimateId,
        } as Model3D,
      ]);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(ModelsFacade);
      let psetParams: PsetParams = { estimateId: 'estimateId', projectId: 'projectId', customerId: 'customerId' };
      subject.loadEstimateModels(psetParams);
      expect(storeMock.dispatch).toHaveBeenCalledWith(ModelsAction.loadModels({ psetParams }));
      expect(storeMock.dispatch).not.toHaveBeenCalledWith(ModelsAction.clearSelectedModel());
    });
    it('should dispatch a loadModels action and clear selected Model action', () => {
      const storeMock = TestBed.inject(MockStore);
      const estimateId = 'estimateId';
      const dispatchSpy = spyOn(storeMock, 'dispatch');
      storeMock.overrideSelector(ModelsQuery.getAllModels, [
        {
          estimateId,
        } as Model3D,
      ]);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(ModelsFacade);
      let psetParams: PsetParams = { estimateId: 'estimateIdNew', projectId: 'projectId', customerId: 'customerId' };
      subject.loadEstimateModels(psetParams);
      expect(storeMock.dispatch).toHaveBeenCalledWith(ModelsAction.loadModels({ psetParams }));
      expect(storeMock.dispatch).toHaveBeenCalledWith(ModelsAction.clearSelectedModel());
    });
  });

  describe('addModel', () => {
    it('should dispatch a addModel action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(ModelsFacade);
      let model: Model3D = {
        id: '1',
        name: 'Name',
        status: '1',
        createdDate: '',
        estimateId: '1',
        thumbnailPath: '',
        customerId: '1',
        projectId: '1',
      };
      subject.addModel(model);
      const action = dispatchSpy.calls.first().args[0];
      expect(action).toEqual(ModelsAction.addModel({ model }));
    });
  });

  describe('updateModel', () => {
    it('should dispatch a updateModel action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(ModelsFacade);
      let model: Model3D = {
        id: '1',
        name: 'Name',
        status: '1',
        createdDate: '',
        estimateId: '1',
        thumbnailPath: '',
        customerId: '1',
        projectId: '1',
      };
      subject.updateModel(model);
      const action = dispatchSpy.calls.first().args[0];
      expect(action).toEqual(ModelsAction.updateModel({ model }));
    });
  });
  describe('selectedModel', () => {
    it('should dispatch a selectedModel action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(ModelsFacade);
      let model: Model3D = {
        id: '1',
        name: 'Name',
        status: '1',
        createdDate: '',
        estimateId: '1',
        thumbnailPath: '',
        customerId: '1',
        projectId: '1',
      };
      subject.selectedModel(model.id);
      const action = dispatchSpy.calls.first().args[0];
      expect(action).toEqual(ModelsAction.selectedModel({ modelId: model.id }));
    });
  });
  describe('clearSelectedModel', () => {
    it('should dispatch a clearSelectedModel action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(ModelsFacade);
      subject.clearSelectedModel();
      const action = dispatchSpy.calls.first().args[0];
      expect(action).toEqual(ModelsAction.clearSelectedModel());
    });
  });
});
