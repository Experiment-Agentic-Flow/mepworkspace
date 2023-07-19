import { TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { featureScopeName } from '@hcworkspace/hcui/takeoff/shared/feature';
import { ContentSearchComponent } from '@hcworkspace/shared/content/unified-search/feature';
import { TRANSLOCO_CONFIG, TRANSLOCO_SCOPE, TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { TakeoffFavoritesFeatureStateServiceInterface } from '../application-services/state.service';
import { FavoriteTakeoffComponent } from './favorite-takeoff.component';

describe('FavoriteTakeoffComponent', () => {
  beforeEach(waitForAsync(() => {
    const stateServiceStub = MockService(TakeoffFavoritesFeatureStateServiceInterface, {
      searchProviderConfigs$: EMPTY,
    });

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [
        FavoriteTakeoffComponent,
        MockComponent(ContentSearchComponent),
      ],
      providers: [
        { provide: TakeoffFavoritesFeatureStateServiceInterface, useFactory: () => stateServiceStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        {
          provide: TRANSLOCO_SCOPE,
          useValue: {
            scope: featureScopeName,
          },
          multi: true,
        },
      ],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(FavoriteTakeoffComponent);
    const component = fixture.componentInstance;

    expect(component).toBeTruthy();
  });

  describe('Search configuration', () => {
    it('should add the provider configuration', () => {
      const stateService = TestBed.inject(TakeoffFavoritesFeatureStateServiceInterface);
      stateService.searchProviderConfigs$ = of(<any>[{ providerKey: 'favorites' }]);

      const fixture = TestBed.createComponent(FavoriteTakeoffComponent);
      fixture.detectChanges();

      const contentSearchComponent = fixture.debugElement
        .query(By.directive(ContentSearchComponent))
        .injector.get(ContentSearchComponent);

      expect(contentSearchComponent.options.providers).toEqual(<any>[{ providerKey: 'favorites' }]);
    });

    it('should configure the add button text', () => {
      const fixture = TestBed.createComponent(FavoriteTakeoffComponent);
      fixture.detectChanges();

      expect(fixture.componentInstance.contentSearchOptions.actions.addSearchItem.text).toEqual(
        'sharedTakeoffFeatureEn.takeoff.addTakeoffButton'
      );
    });
  });
});
