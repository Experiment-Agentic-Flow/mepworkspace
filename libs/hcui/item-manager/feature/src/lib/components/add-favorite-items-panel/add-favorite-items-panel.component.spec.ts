import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FavoritesService, ItemManagerFacade } from '@hcworkspace/hcui/item-manager/data-access';
import { ContentSearchOptions } from '@hcworkspace/shared/content-search/feature';
import { AddFavoriteItemsPanelComponent } from './add-favorite-items-panel.component';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { StateService } from '../../application-services/state.service';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { EMPTY, of, Subject } from 'rxjs';
import { FavoriteToolbarOptions } from '../../models/FavoriteToolbarOptions';
import { By } from '@angular/platform-browser';

describe('AddFavoriteItemsPanelComponent', () => {
  let component: AddFavoriteItemsPanelComponent;
  let fixture: ComponentFixture<AddFavoriteItemsPanelComponent>;

  const stateService = MockService(StateService, {
    favoriteItemsContentProviders$: of(<any>[
      { id: '1', contentSearchConfig: { providerKey: 'first' } },
      { id: '2', contentSearchConfig: { providerKey: 'second' } },
    ])
  }); 

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.init()],
      declarations: [ AddFavoriteItemsPanelComponent, ],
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
    it('shouldset the active Favorite toolbar option', () => {
      spyOn(component, 'onActiveToolbarOptionChanged').and.returnValue();
      component.activeFavoriteToolbarOption = FavoriteToolbarOptions.Assemblies;
      
      fixture.detectChanges();
      
      expect(fixture.debugElement.query(By.css('#assembliesContainer')).nativeElement).not.toBeNull();
      expect(fixture.debugElement.query(By.css('#contentSearchContainer')).nativeElement).toBeNull();
    });
  });

  describe('ngOnInit', () =>{
    it('should set the content search add buttons text', () => {
     expect(component.contentSearchOptions.actions.addSearchItem.text).toEqual('en.en.itemManager.favorites.addToListButton');
    });

    it('should add the content search configuration for each content provider', () => {
      expect(fixture.componentInstance.contentSearchOptions.providers).toEqual(<any>[{ providerKey: 'first' }, { providerKey: 'second' }]);
    });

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

  describe('ngOnInit', () =>{
    it('should set the content search add buttons text', () => {
     expect(component.contentSearchOptions.actions.addSearchItem.text).toEqual('en.en.itemManager.favorites.addToListButton');
    });

    it('should add the content search configuration for each content provider', () => {
      expect(fixture.componentInstance.contentSearchOptions.providers).toEqual(<any>[{ providerKey: 'first' }, { providerKey: 'second' }]);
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
