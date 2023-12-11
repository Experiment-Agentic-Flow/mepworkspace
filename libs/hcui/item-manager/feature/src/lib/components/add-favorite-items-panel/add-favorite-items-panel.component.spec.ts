import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FavoritesService } from '@hcworkspace/hcui/item-manager/data-access';
import { ContentSearchComponent, ContentSearchOptions } from '@hcworkspace/shared/content/unified-search/feature';
import { AddFavoriteItemsPanelComponent } from './add-favorite-items-panel.component';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { StateService } from '../../application-services/state.service';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { of, Subject } from 'rxjs';
import { FavoriteToolbarOptions } from '../../models/FavoriteToolbarOptions';
import { By } from '@angular/platform-browser';

describe('AddFavoriteItemsPanelComponent', () => {
  let component: AddFavoriteItemsPanelComponent;
  let fixture: ComponentFixture<AddFavoriteItemsPanelComponent>;

  let stateService;

  beforeEach(async () => {
    stateService = MockService(StateService, {
      favoriteItemsContentProviders$: of(<any>[
        { id: '1', contentSearchConfig: { providerKey: 'library1' } },
        { id: '2', contentSearchConfig: { providerKey: 'library2' } },
      ]),

      assembliesContentProviders$: of(<any>[
        { id: '3', contentSearchConfig: { providerKey: 'assembly1' } },
        { id: '4', contentSearchConfig: { providerKey: 'assembly2' } },
      ]),
    });

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule
      ],
      declarations: [AddFavoriteItemsPanelComponent, MockComponent(ContentSearchComponent)],
      providers: [
        { provide: FavoritesService, useFactory: () => MockService(FavoritesService) },
        { provide: StateService, useFactory: () => stateService },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AddFavoriteItemsPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('activeFavoriteToolbarOption input', () => {
    it('should set the active content serach to assemblies when the assemblies tab is open', async () => {
      spyOn(component, 'onActiveToolbarOptionChanged').and.returnValue();
      component.activeFavoriteToolbarOption = FavoriteToolbarOptions.Assemblies;
      component.showAssembliesSearch = true;

      fixture.detectChanges();

      expect(fixture.debugElement.query(By.css('#assembliesContainer'))).not.toBeNull();
      expect(fixture.debugElement.query(By.css('#librarySearchContainer'))).toBeNull();
    });

    it('should set the active content search to libraries when the library tab is open', async () => {
      spyOn(component, 'onActiveToolbarOptionChanged').and.returnValue();
      component.activeFavoriteToolbarOption = FavoriteToolbarOptions.Library;
      component.showLibrarySearch = true;

      fixture.detectChanges();

      expect(fixture.debugElement.query(By.css('#assembliesContainer'))).toBeNull();
      expect(fixture.debugElement.query(By.css('#librarySearchContainer'))).not.toBeNull();
    });
  });

  describe('ngOnInit', () => {
    it('should set the content search add buttons text', () => {
      expect(component.contentSearchOptions.actions.addSearchItem.text).toEqual(
        'en.en.itemManagerFeature.favorites.addToListButton'
      );
    });
  });

  describe('onActiveToolbarOptionChanged', () => {
    describe('current tab is library', () => {
      it('should set the content search content providers to the favoriteItemContentProviders', () => {
        component.onActiveToolbarOptionChanged(FavoriteToolbarOptions.Library);

        expect(component.contentSearchOptions.providers).toEqual(<any>[
          { providerKey: 'library1' },
          { providerKey: 'library2' },
        ]);
      });

      [<any>[{ providerKey: 'library1' }, { providerKey: 'library2' }], <any>[]].forEach((providers) => {
        it(`should set showLibrarySearch to ${providers.length > 0} after loading providers: ${JSON.stringify(
          providers
        )}`, () => {
          const stateService = TestBed.inject(StateService);
          stateService.favoriteItemsContentProviders$ = of(providers);

          component.onActiveToolbarOptionChanged(FavoriteToolbarOptions.Library);

          expect(component.showLibrarySearch).toEqual(providers.length > 0);
        });
      });
    });

    describe('current tab is assemblies', () => {
      it('should set the content search content providers to the assembliesContentProviders', () => {
        component.onActiveToolbarOptionChanged(FavoriteToolbarOptions.Assemblies);

        expect(component.contentSearchOptions.providers).toEqual(<any>[
          { providerKey: 'assembly1' },
          { providerKey: 'assembly2' },
        ]);
      });

      [<any>[{ providerKey: 'assembly1' }, { providerKey: 'assembly2' }], <any>[]].forEach((providers) => {
        it(`should set showAssembliesSearch to ${providers.length > 0} after loading providers: ${JSON.stringify(
          providers
        )}`, () => {
          const stateService = TestBed.inject(StateService);
          stateService.assembliesContentProviders$ = of(providers);

          component.onActiveToolbarOptionChanged(FavoriteToolbarOptions.Assemblies);

          expect(component.showAssembliesSearch).toEqual(providers.length > 0);
        });
      });
    });
  });

  describe('onContentSearchReady', () => {
    it('should call addFavoriteListItemFromContentSearch when a search item is added', () => {
      const favoritesService: FavoritesService = TestBed.inject(FavoritesService);
      const addfavoriteItemSpy = spyOn(favoritesService, 'addFavoriteListItemFromContentSearch').and.callFake(() => {});

      component.selectedFavorite = <any>{
        id: '123456',
        items: <any>[{ id: '123456' }, { id: '6789474' }],
      };

      const addItemSubject = new Subject<any>();
      const options = new ContentSearchOptions();
      options.api = <any>{
        events: {
          searchItemsAdded$: addItemSubject.asObservable(),
        },
      };

      const searchItemAdded = {
        providerKey: '',
        data: [
          {
            id: 'id',
          },
        ],
      };

      component.onContentSearchReady(options);
      fixture.detectChanges();

      addItemSubject.next(searchItemAdded);

      expect(addfavoriteItemSpy).toHaveBeenCalledWith('123456', searchItemAdded, 2);
    });
  });
});
