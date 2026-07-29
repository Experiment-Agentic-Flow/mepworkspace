import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ContentSearchComponent } from '@hcworkspace/shared/content/unified-search/feature';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { TakeoffSearchComponent } from './takeoff-search.component';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { signal, provideZoneChangeDetection } from '@angular/core';

describe('TakeoffSearchComponent', () => {
  let authenticateApi: AuthenticateApi;

  beforeEach(async () => {
    authenticateApi = MockService(AuthenticateApi, {
      get userId() {
        return signal('test-user-id');
      },
    });

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [TakeoffSearchComponent, MockComponent(ContentSearchComponent)],
      providers: [{ provide: AuthenticateApi, useValue: authenticateApi }, provideZoneChangeDetection()],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(TakeoffSearchComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should set search options', () => {
    const fixture = TestBed.createComponent(TakeoffSearchComponent);
    const component = fixture.componentInstance;
    component.providerConfigs = [{ providerKey: 'provider1' }] as any[];
    component.providerIdentifier = 'provider1';
    fixture.detectChanges();

    expect(component.contentSearchOptions.providers[0].providerKey).toEqual('provider1');
    expect(component.contentSearchOptions.searchResults.pageSize).toEqual(100);
    expect(component.contentSearchOptions.search.rememberLastUsedProvider).toBeTruthy();
    expect(component.contentSearchOptions.search.lastUsedProviderLocalStorageKey).toEqual(
      'last-used-provider-takeoff-provider1-test-user-id'
    );
  });

  it('should reset page size of search results options', () => {
    const fixture = TestBed.createComponent(TakeoffSearchComponent);
    const component = fixture.componentInstance;
    component.providerConfigs = [{ providerKey: 'provider1' }] as any[];
    component.providerIdentifier = 'provider1';
    component.pageSize = 50;
    fixture.detectChanges();

    expect(component.contentSearchOptions.providers[0].providerKey).toEqual('provider1');
    expect(component.contentSearchOptions.searchResults.pageSize).toEqual(50);
    expect(component.contentSearchOptions.search.rememberLastUsedProvider).toBeTruthy();
    expect(component.contentSearchOptions.search.lastUsedProviderLocalStorageKey).toEqual(
      'last-used-provider-takeoff-provider1-test-user-id'
    );
  });

  describe('Search configuration', () => {
    it('should add the configured provider search configs', () => {
      const fixture = TestBed.createComponent(TakeoffSearchComponent);
      fixture.componentInstance.providerConfigs = [{ providerKey: 'provider-key' }] as any[];
      fixture.detectChanges();

      const contentSearchComponent = fixture.debugElement
        .query(By.directive(ContentSearchComponent))
        .injector.get(ContentSearchComponent);

      expect(contentSearchComponent.options.providers[0].providerKey).toEqual('provider-key');
    });

    it('should configure the translated search add button text for takeoff', () => {
      const fixture = TestBed.createComponent(TakeoffSearchComponent);
      fixture.detectChanges();

      expect(fixture.componentInstance.contentSearchOptions.actions.addSearchItem.text).toEqual(
        'coreTakeoffFeature.takeoffSearch.addTakeoffButton'
      );
    });
  });

  describe('Takeoff Item selected', () => {
    it('should notify consumers that an item was selected for takeoff', () => {
      const options = {
        api: {
          events: {
            searchItemsAdded$: of({
              providerKey: 'provider-key',
              filterKey: 'filter-9',
              data: [
                {
                  id: 'item-id',
                },
              ],
            }),
          },
        },
      };

      const fixture = TestBed.createComponent(TakeoffSearchComponent);
      const takeoffClickedSpy = jest.spyOn(fixture.componentInstance.takeoffClicked, 'emit');

      fixture.componentInstance.onContentSearchReady(options as any);

      expect(takeoffClickedSpy).toHaveBeenCalledWith({
        providerKey: 'provider-key',
        item: { id: 'item-id' },
        filterKey: 'filter-9',
      });
    });
  });
});
