import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { ContentProviderFactory } from '../services/factories/content-provider.factory';
import { TakeoffHvacStateService } from './takeoff-hvac-feature-state.service';

describe('TakeoffHvacStateService', () => {
  beforeEach(() => {
    const contentProviderFactoryStub: ContentProviderFactory = <any>{
      hvacContentProviders$: of(),
    };

    TestBed.configureTestingModule({
      providers: [
        TakeoffHvacStateService,
        { provide: ContentProviderFactory, useFactory: () => contentProviderFactoryStub },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(TakeoffHvacStateService);
    expect(subject).toBeTruthy();
  });

  it('should provide hvacContentProviders$', () => {
    const providerFactory = TestBed.inject(ContentProviderFactory);
    providerFactory.hvacContentProviders$ = of(<any>{id: 1234});

    const emits = [];
    const subject = TestBed.inject(TakeoffHvacStateService) as TakeoffHvacStateService;
    subject.hvacContentProviders$.subscribe((e) => emits.push(e));
    expect(emits[0]).toEqual({id: 1234});
  });
});
