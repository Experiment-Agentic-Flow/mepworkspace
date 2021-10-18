import { TestBed, async } from '@angular/core/testing';

import { Observable, of } from 'rxjs';

import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';

import { NxModule, DataPersistence } from '@nrwl/angular';
import { hot } from '@nrwl/angular/testing';

import { LayersEffects } from './layers.effects';
import * as LayersActions from './layers.actions';
import { LayersStateService } from '../application-services/layers-state.service';
import { LayersConfig } from '../config/layersConfig';
import { LayersOrganizerService } from '../services/layers-organizer.service';
import { LogsFacade } from '@hcworkspace/logger';
import { LayersFacade } from './layers.facade';

describe('LayersEffects', () => {
  let actions: Observable<any>;
  let effects: LayersEffects;

  const stateService: LayersStateService = <any>{
    accessToken$: of('token'),
    customerId$: of('customerId'),
    estimateId$: of('estimateId')
  };

  const layersConfig: LayersConfig = <any>{
    organizerURI: 'https://org-test.uri.com/v1/',
    environmentType: 'test',
  };

  const organizerServiceStub: LayersOrganizerService = <any>{
    createTree() { },
    listNodes() { },
    getTree() { },
    createNode() { }
  };

  const logsFacadeStub = <any>{
    saveLog() { },
  };

  const layersFacade: LayersFacade = <any>{
    activeForestId$: of('active-forest-id'),
    activeTreeId$: of('active-tree-id')
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot()],
      providers: [
        LayersEffects,
        { provide: LayersStateService, useFactory: () => stateService },
        { provide: LayersConfig, useFactory: () => layersConfig },
        { provide: LayersOrganizerService, useFactory: () => organizerServiceStub },
        { provide: LogsFacade, useFactory: () => logsFacadeStub },
        { provide: LayersFacade, useFactory: () => layersFacade },
        provideMockActions(() => actions),
        provideMockStore()],
    });

    effects = TestBed.get(LayersEffects);
  });

  it('should be created', () => {
    effects = TestBed.inject(LayersEffects);
    expect(effects).toBeTruthy();
  });

  describe('initializeLayersForest$', () => {
    it('should work', () => {
      // const stateService = TestBed.inject(LayersStateService);
      // spyOnProperty(stateService, 'customerId$').and.returnValue(of('customerId'));

      actions = hot('-a-|', { a: LayersActions.initializeLayersForest() });
      const forestId = 'MepLayersCustomerForest_customerId_test';

      const expected = hot('-a-|', { a: LayersActions.initializeLayersForestSuccess({ forestId: forestId }) });

      expect(effects.initializeLayersForest$).toBeObservable(expected);
    });
  });
});
