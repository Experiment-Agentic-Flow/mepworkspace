import { Observable, of } from 'rxjs';
import { ModelsEffects } from './models.effects';
import { ModelsService } from '../services/models.service';
import { EffectsModule } from '@ngrx/effects';
import { TestBed } from '@angular/core/testing';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';
import * as ModelsActions from './models.actions';
import { MockService } from 'ng-mocks';
describe(ModelsEffects.name, () => {
  let actions: Observable<any>;
  let effects: ModelsEffects;
  let service: ModelsService;
  beforeEach(() => {
    service = MockService(ModelsService);
    spyOnAllFunctions(service);
    TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        ModelsEffects,
        provideMockActions(() => actions),
        { provide: ModelsService, useFactory: () => service },
      ],
    });
    effects = TestBed.inject(ModelsEffects);
  });
  describe('loadModels$', () => {
    it('should work', () => {
      actions = of(ModelsActions.loadModels({ payload: 'estimateId' }));
      const serviceStub = TestBed.inject(ModelsService);
      let expectedRes: [
        {
          id: 'id2';
          name: '3DModel2';
          thumbnailPath: 'https://dev-content.mepdevelopment.com/mep-300000321148167-a0072d9772184dc6b95333f4bdee7022-thumb.png';
          status: 2;
          createdDate: '21/06/23';
          estimateId: 'estimateId';
        }
      ];
      serviceStub.loadModels = () => of(expectedRes);
      let res = [];
      effects.loadModels$.subscribe((model) => {
        res.push(model.payload);
      });
      expect(res).toEqual([expectedRes]);
    });
  });
});
