import { TestBed } from '@angular/core/testing';
import { ModelsApiService } from './models-api.service';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { ModelsFacade } from '../+state/models.facade';
import { of } from 'rxjs';
import { Model3D, Update3DModelRequest } from '@hcworkspace/livecount/models/model';

describe('ModelsApiService', () => {
  let service: ModelsApiService;
  let facadeMock: Partial<ModelsFacade>;

  beforeEach(() => {
    facadeMock = {
      modelsLoaded$: of(true),
      models$: of([{ id: '1' } as Model3D]),
      updateModels: jest.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        ModelsApiService,
        provideMockStore({}),
        { provide: ModelsFacade, useValue: facadeMock },
      ],
    });

    service = TestBed.inject(ModelsApiService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should expose modelsLoaded$ from facade', (done) => {
    service.modelsLoaded$.subscribe(value => {
      expect(value).toBe(true);
      done();
    });
  });

  it('should expose models$ from facade', (done) => {
    service.models$.subscribe(models => {
      expect(models).toEqual([{ id: '1' } as Model3D]);
      done();
    });
  });

  it('should call updateModels on the facade when updateModels is called', () => {
    const updateRequests: Update3DModelRequest[] = [
      { id: '1', fieldName: 'name', updatedValue: 'Updated Model Name' }
    ];

    service.updateModels(updateRequests);

    expect(facadeMock.updateModels).toHaveBeenCalledWith(updateRequests);
  });
});