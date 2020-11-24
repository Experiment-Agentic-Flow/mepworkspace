import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TranslocoService, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ItemLibraryProviderConfig } from './item-library-provider.config';
import { ItemLibrarySearchProvider } from '../adapters/item-library-search-provider.adapter';
import { of } from 'rxjs';

describe('Item Library Provider Config', () => {

  beforeEach(() => {
    const itemLibrarySearchProviderStub = {};

    const translocoServiceStub: TranslocoService = <any>{
      events$: of({ type: 'translationLoadSuccess' }),
      translate(item) { return item; }
    };

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        ItemLibraryProviderConfig,
        { provide: ItemLibrarySearchProvider, useFactory: () => itemLibrarySearchProviderStub }
      ]
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(ItemLibraryProviderConfig);

    expect(subject).toBeDefined();
  });

  it('should configure the content name', () => {

    const subject = TestBed.inject(ItemLibraryProviderConfig) as ItemLibraryProviderConfig;

    expect(subject.providerName).toEqual('itemLibraryProvider.providerName');
  });

  it('should configure the content search provider', () => {
    const mockSearchProvider = TestBed.inject(ItemLibrarySearchProvider);
    const subject = TestBed.inject(ItemLibraryProviderConfig) as ItemLibraryProviderConfig;

    expect(subject.searchProvider).toBe(mockSearchProvider);
  });

});
