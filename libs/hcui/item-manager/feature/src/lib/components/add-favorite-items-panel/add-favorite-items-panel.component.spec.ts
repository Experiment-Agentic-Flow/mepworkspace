import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FavoritesService } from '@hcworkspace/hcui/item-manager/data-access';
import { ContentSearchComponent, ContentSearchOptions } from '@hcworkspace/shared/content-search/feature';
import { AddFavoriteItemsPanelComponent } from './add-favorite-items-panel.component';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { StateService } from '../../application-services/state.service';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { of, Subject } from 'rxjs';
import { FavoriteToolbarOptions } from '../../models/FavoriteToolbarOptions';
import { By } from '@angular/platform-browser';

describe('AddFavoriteItemsPanelComponent', () => {
  let component: AddFavoriteItemsPanelComponent;
  let fixture: ComponentFixture<AddFavoriteItemsPanelComponent>;

  const stateService = MockService(StateService, {
    favoriteItemsContentProviders$: of(<any>[
      { id: '1', contentSearchConfig: { providerKey: 'library1' } },
      { id: '2', contentSearchConfig: { providerKey: 'library2' } },
    ]),

    assembliesContentProviders$: of(<any>[
      { id: '3', contentSearchConfig: { providerKey: 'assembly1' } },
      { id: '4', contentSearchConfig: { providerKey: 'assembly2' } },
    ])
  }); 

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.init()],
      declarations: [ 
        AddFavoriteItemsPanelComponent,
        MockComponent(ContentSearchComponent)
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: FavoritesService, useFactory: () => MockService(FavoritesService) },
        { provide: StateService, useFactory: () => stateService },
       
      ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AddFavoriteItemsPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('activeFavoriteToolbarOption input',() => {
    it('shouldset the active content serach to assemblies when the assemblies tab is open', async () => {
      spyOn(component, 'onActiveToolbarOptionChanged').and.returnValue();
      component.activeFavoriteToolbarOption = FavoriteToolbarOptions.Assemblies;
      
      fixture.detectChanges();
     
      expect(fixture.debugElement.query(By.css('#assembliesContainer'))).not.toBeNull();
      expect(fixture.debugElement.query(By.css('#contentSearchContainer'))).toBeNull();
    });

    it('shouldset the active content search to libraries when the library tab is open', async () => {
      spyOn(component, 'onActiveToolbarOptionChanged').and.returnValue();
      component.activeFavoriteToolbarOption = FavoriteToolbarOptions.Library;
      
      fixture.detectChanges();
     
      expect(fixture.debugElement.query(By.css('#assembliesContainer'))).toBeNull();
      expect(fixture.debugElement.query(By.css('#contentSearchContainer'))).not.toBeNull();
    });
  });

  describe('ngOnInit', () =>{
    it('should set the content search add buttons text', () => {
     expect(component.contentSearchOptions.actions.addSearchItem.text).toEqual('en.en.itemManager.favorites.addToListButton');
    });
  });

  describe('onActiveToolbarOptionChanged', () =>{
    it('should set the content search content providers to the favoriteItemContentProviders when the currect tab is library', () => {
      component.onActiveToolbarOptionChanged(FavoriteToolbarOptions.Library);

      expect(fixture.componentInstance.contentSearchOptions.providers).toEqual(<any>[ { providerKey: 'library1' },{ providerKey: 'library2' } ]);
    });

    it('should set the content search content providers to the assembliesContentProviders when the currect tab is assemblies', () => {
      component.onActiveToolbarOptionChanged(FavoriteToolbarOptions.Assemblies);

      expect(fixture.componentInstance.contentSearchOptions.providers).toEqual(<any>[ { providerKey: 'assembly1' },{ providerKey: 'assembly2' } ]);
    });
  });

  describe('onContentSearchReady', () => {
    it('should call addFavoriteListItemFromContentSearch when a search item is added', () => {
      const favoritesService: FavoritesService = TestBed.inject(FavoritesService);
      const addfavoriteItemSpy = spyOn(favoritesService, 'addFavoriteListItemFromContentSearch').and.callFake(() => {});

      component.selectedFavorite = <any>{
        id: "123456",
        items:<any>[{id: "123456"}, {id: "6789474"}]
      };

      const addItemSubject = new Subject();
      const options = new ContentSearchOptions();
      options.api = <any>{
        events: {
          searchItemAdded$: addItemSubject.asObservable()
        }
      };

      const searchItemAdded = {
        providerKey: '',
          data: {
            id: 'id',
          },
        };
     
      component.onContentSearchReady(options);
      fixture.detectChanges();

      addItemSubject.next(searchItemAdded)

      expect(addfavoriteItemSpy).toHaveBeenCalledWith("123456", searchItemAdded, 2);
    });
  });

});
