import { TestBed } from '@angular/core/testing';
import { ContentProviderFacade } from './content-provider.facade';
import { provideMockStore } from '@ngrx/store/testing';
import * as ContentSearchActions from '../+state/content-search.actions';
import { Store } from '@ngrx/store';
import { of, EMPTY, scheduled } from 'rxjs';
import { contentSearchQuery } from './content-search.selectors';
import { tap, map } from 'rxjs/operators';

describe('ContentProviderFacade', () => {

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ContentProviderFacade,
        provideMockStore()
      ]
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(ContentProviderFacade);
    expect(subject).toBeTruthy();
  });

  describe('addContentProvider', () => {
    it('should dispatch an action to add the registering content provider', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = <ContentProviderFacade>TestBed.inject(ContentProviderFacade);

      const providerId = subject.addContentProvider('provider-name', 'provider-key', <any>{});

      expect(mockStore.dispatch).toHaveBeenCalledWith(ContentSearchActions.addContentProvider(<any>{ id: providerId, name: 'provider-name', key: 'provider-key' }));
    });
  });

  describe('selectContentProvider', () => {
    it('should dispatch an action to select the specified content provider', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = <ContentProviderFacade>TestBed.inject(ContentProviderFacade);

      subject.selectContentProvider('provider-id');

      expect(mockStore.dispatch).toHaveBeenCalledWith(ContentSearchActions.selectContentProvider('provider-id'))
    });
  });

  describe('contentProviders$', () => {
    it('should emit a list of the content providers that have been added that includes the search adapter', () => {
      let providerId = '';
      const mockStore = TestBed.inject(Store);
      mockStore.select = jasmine.createSpy('select').and.callFake(selector => {
        if (selector === contentSearchQuery.getContentProviders) {
          return of([{ id: providerId, name: 'content-provider-name', key: 'content-provider-key' }]).pipe(
            tap((providers) => providers[0].id = providerId)
          );
        } else {
          return EMPTY;
        }
      });

      const subject = TestBed.inject(ContentProviderFacade) as ContentProviderFacade;
      providerId = subject.addContentProvider('content-provider-name', 'content-provider-key', <any>{});

      const emits = [];
      subject.contentProviders$.subscribe(result => emits.push(result));

      expect(emits[0][0].name).toEqual('content-provider-name');
      expect(emits[0][0].key).toEqual('content-provider-key');
      expect(emits[0][0].searchAdapter).toEqual({});
    });
  });

  describe('selectedContentProvider$', () => {
    it('should emit the currently selected provider', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.select = jasmine.createSpy('select').and.callFake(selector => {
        if (selector === contentSearchQuery.getContentProviders) {
          return of([{ id: 'provider-id-1' }, { id: 'provider-id-2' }]);
        }
        else if (selector === contentSearchQuery.getSelectedProvider) {
          return of('provider-id-1');
        }
        else {
          return EMPTY;
        }
      });
      const subject = TestBed.inject(ContentProviderFacade) as ContentProviderFacade;

      const emits = [];
      subject.selectedContentProvider$.subscribe(result => emits.push(result));

      expect(emits[0].id).toEqual('provider-id-1');
    });
  });

  describe('selectedContentProviderId$', () => {
    it('should emit the currently selected provider Id', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.select = jasmine.createSpy('select').and.callFake(selector => {
       if (selector === contentSearchQuery.getSelectedProvider) {
          return of('provider-id-1');
        }
        else {
          return EMPTY;
        }
      });
      const subject = TestBed.inject(ContentProviderFacade) as ContentProviderFacade;

      const emits = [];
      subject.selectedContentProviderId$.subscribe(result => emits.push(result));

      expect(emits[0]).toEqual('provider-id-1');
    });
  });


  describe('removeContentProviders', () =>{
    it('should dispatch an action to remove all content providers', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');

      const subject = <ContentProviderFacade>TestBed.inject(ContentProviderFacade);
      subject.removeContentProviders();

      expect(mockStore.dispatch).toHaveBeenCalledWith(ContentSearchActions.removeContentProviders());
    });
  })
});
