import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { NxModule } from '@nrwl/angular';
import { Observable, of } from 'rxjs';
import { hot, cold } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';

import { AssetManagerService } from '../services/assetmanager.service';

import * as AssembliesActions from './assemblies.actions';
import { AssembliesEffects } from './assemblies.effects';

describe('AssembliesEffects', () => {
  let effects: AssembliesEffects;
  let actions$: Observable<any>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot()],
      providers: [
        AssembliesEffects, 
        provideMockActions(() => actions$), 
        provideMockStore(),
        { provide: AssetManagerService, useFactory: () => MockService(AssetManagerService) },
      ],
    });

    effects = TestBed.inject(AssembliesEffects);
  });

  it('should dispatch an action to setAccessManagerSuccess when an setAccessManager action is triggered', () => {
    const serviceStub = TestBed.inject(AssetManagerService);
    const subject = TestBed.inject(AssembliesEffects);

    const configureAuthResponse = cold('a', { a: true });
    spyOn(serviceStub, 'configAuth').and.returnValue(configureAuthResponse);
    actions$ = hot('-a', {
      a: AssembliesActions.setAssetManager({
        environment: '',
        accessToken: '',
        idToken: ''
      }),
    });

    expect(subject.init$).toBeObservable(
      hot('-a', { a: AssembliesActions.setAssetManagerSuccess({ isConfigured: true }) })
    );
  });

});


