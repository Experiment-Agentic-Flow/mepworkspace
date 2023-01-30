import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { ContentProviderFactory } from './../services/factories/content-provider.factory';
import { TakeoffLibraryStateService } from './takeoff-library-state.service';

describe('TakeoffLibraryStateService', () => {
  beforeEach(() => {
    const contentProviderFactoryStub: ContentProviderFactory = <any>{
      searchProviderConfigs$: of(),
    };

    TestBed.configureTestingModule({
      providers: [
        TakeoffLibraryStateService,
        { provide: ContentProviderFactory, useFactory: () => contentProviderFactoryStub },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(TakeoffLibraryStateService);
    expect(subject).toBeTruthy();
  });

  it('should provide searchProviderConfigs$', () => {
    const providerFactory = TestBed.inject(ContentProviderFactory);
    providerFactory.searchProviderConfigs$ = of(<any>{ id: 1234 });

    const emits = [];
    const subject = TestBed.inject(TakeoffLibraryStateService) as TakeoffLibraryStateService;
    subject.searchProviderConfigs$.subscribe((e) => emits.push(e));
    expect(emits[0]).toEqual({ id: 1234 });
  });
});
