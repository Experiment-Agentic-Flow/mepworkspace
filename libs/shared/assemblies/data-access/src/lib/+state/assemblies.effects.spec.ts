import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { NxModule } from '@nrwl/angular';
import { Observable, of } from 'rxjs';
import { hot, cold } from 'jasmine-marbles';

import { AssetManagerService } from '../services/assetmanager.service';

import * as AssembliesActions from './assemblies.actions';
import { AssembliesEffects } from './assemblies.effects';
import { AssetManagerAbstract } from '../services/assetmanager-abstract.service';

describe('AssembliesEffects', () => {
  let effects: AssembliesEffects;
  let actions$: Observable<any>;
  let assetManager: AssetManagerAbstract  = {
    configureAuth: function (): Observable<boolean> {
      return of(true);
    },
    createAsset: function (name: string) {
      throw new Error('Function not implemented.');
    },
    addItemInAsset: function (id: string, item: Map<string, string>) {
      throw new Error('Function not implemented.');
    },
    saveAssetToDO: function () {
      throw new Error('Function not implemented.');
    }
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot()],
      providers: [
        AssembliesEffects, 
        { provide: AssetManagerAbstract, useFactory: () => assetManager },
        provideMockActions(() => actions$), 
        provideMockStore()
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


