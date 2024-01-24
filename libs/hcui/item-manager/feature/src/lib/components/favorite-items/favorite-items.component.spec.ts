import { ComponentFixture, fakeAsync, flush, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { FavoritesService, ItemManagerFacade } from '@hcworkspace/hcui/item-manager/data-access';
import { ContentSearchOptions } from '@hcworkspace/shared/content/unified-search/feature';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { defaultCreateToolbarItem, defaultDeleteToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { of, Subject } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { FavoriteItemsComponent } from './favorite-items.component';
import { ActivatedRoute } from '@angular/router';
import { FavoriteItemsGridConfig } from './configuration/favorite-items-grid.config';
import { Component, Directive, Input } from '@angular/core';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { FavoriteToolbarOptions } from '../../models/FavoriteToolbarOptions';

@Component({ selector: 'mep-slider-panel', template: '' })
class SliderPanelStub {
  @Input() canTrapFocus: boolean = false;
  @Input() slideDirection: string = 'right';
  @Input() panelWidth: string = '300';
  @Input() panelHeight: string = null;
  @Input() panelTopPosition: string = null;
  @Input() showCloseBtn = true;
  @Input() closePanelTitle: string = null;
  @Input() showMepBusy = false;
  @Input() mepBusySize = 'small';
  @Input() mepBusyPosition = 'centre';
  @Input() isOpen = false;
  @Input() isHeaderHidden = false;
  @Input() grayBackground = false;
}

@Directive({ selector: '[mepSpinner]' })
class MepSpinnerDirectiveStub {
  @Input() mepSpinner;
  @Input() mepSpinnerSize;
}

@Component({ selector: 'mep-grid', template: '' })
class GridStub {
  @Input() gridOptions: null;
}

@Component({ selector: 'mep-no-items', template: '' })
class NoItemsStub {
  @Input() gridOptions: null;
  @Input() message: null;
}

describe('FavoriteItemsComponent', () => {
  let component: FavoriteItemsComponent;
  let fixture: ComponentFixture<FavoriteItemsComponent>;

  beforeEach(async () => {
    const itemManagerFacadeStub = <any>{
      toolbarItems$: of({}),
      selectedFavorite$: of({
        id: '123456',
        items: [{ id: 'test' }],
      }),
      setSelectedItem(item: any) {},
      loadFavorite(favoriteId) {},
      setBreadcrumbs(crumbs) {},
      deleteFavoriteItem(favoriteId, favoriteItemId) {},
    };

    const favoritesServiceMock = <any>{
      addFavoriteListItemFromContentSearch(favoriteId: string, searchItem: any, sortOrder: number) {},
    };

    const translocoServiceStub: TranslocoService = <any>{
      translateObject() {
        return {};
      },
      translate(item) {
        return item;
      },
      getActiveLang() {
        return '';
      },
      config: {
        availableLangs: ['en-GB', 'en-US'],
        defaultLang: 'en-US',
        reRenderOnLangChange: false,
      },
      langChanges$: of(),
    };

    const itemManagerStateService = {
      get favoriteItemsContentProviders$() {
        return of();
      },
      get improveFavoritesFeatureEnabled$() {
        return of();
      },
    };

    const favoriteItemsGridConfigMock = {
      getGridOptions() {
        return {
          editing: {
            mode: '',
          },
          scrolling: {
            showScrollbar: '',
          },
          remoteOperations: false,
          paging: {
            pageSize: 0,
          },
          wordWrapEnabled: false,
          hoverStateEnabled: false,
          toolbarOptions: {
            visible: false,
            elementAttr: {},
          },
        };
      },
    };

    const activatedRouteMock = <any>{
      paramMap: of({
        get(param) {
          return '123456';
        },
      }),
    };

    await TestBed.configureTestingModule({
      imports: [FormsModule, 
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      declarations: [FavoriteItemsComponent, GridStub, SliderPanelStub, NoItemsStub, MepSpinnerDirectiveStub],
      providers: [
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: ItemManagerFacade, useFactory: () => itemManagerFacadeStub },
        { provide: StateService, useFactory: () => itemManagerStateService },
        { provide: FavoriteItemsGridConfig, useFactory: () => favoriteItemsGridConfigMock },
        { provide: ActivatedRoute, useFactory: () => activatedRouteMock },
        { provide: FavoritesService, useFactory: () => favoritesServiceMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(FavoriteItemsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should add the content search configuration for each content provider', () => {
    const stateService: StateService = TestBed.inject(StateService);
    spyOnProperty(stateService, 'favoriteItemsContentProviders$').and.returnValue(
      of(<any>[
        { id: '1', contentSearchConfig: { providerKey: 'first' } },
        { id: '2', contentSearchConfig: { providerKey: 'second' } },
      ])
    );

    const fixture = TestBed.createComponent(FavoriteItemsComponent);
    fixture.detectChanges();

    expect(fixture.componentInstance.contentSearchOptions.providers).toEqual(<any>[
      { providerKey: 'first' },
      { providerKey: 'second' },
    ]);
  });

  describe('constructor', () => {
    it('should configure the grid options', () => {
      const translateService = TestBed.inject(TranslocoService);
      fixture.detectChanges();

      expect(component.gridOptions).toEqual(
        jasmine.objectContaining({
          editing: {
            mode: 'cell',
          },
          scrolling: {
            showScrollbar: 'onHover',
          },
          remoteOperations: true,
          paging: {
            pageSize: 100,
          },
          wordWrapEnabled: false,
          hoverStateEnabled: true,
          toolbarOptions: {
            visible: true,
            elementAttr: { id: 'favoriteItemsGridToolbar' },
            items: [
              {
                ...defaultDeleteToolbarItem,
                id: 'deleteFavoriteItem',
                disableItem$: component.menuItemDisabled$,
                itemClicked: jasmine.any(Function)
              },
              {
                ...defaultCreateToolbarItem,
                id: 'createFavoriteItem',
                text: translateService.translate('itemManagerFeature.favorites.addItemsButton'),
                tooltipText: component.getCreateItemTooltip(),
                disableItem$: component.addItemsDisabled$,
                itemClicked: jasmine.any(Function)                
              },
            ],
          },
        })
      );
    });

    it('should call loadFavorite with the id passed into the url', () => {
      const itemManagerFacade: ItemManagerFacade = TestBed.inject(ItemManagerFacade);
      const loadFavoriteSpy = spyOn(itemManagerFacade, 'loadFavorite').and.callFake(() => {});
      const fixture = TestBed.createComponent(FavoriteItemsComponent);
      fixture.detectChanges();

      expect(loadFavoriteSpy).toHaveBeenCalledWith('123456');
    });

    it('should set the selected favourite and grid datasource', () => {
      expect(component.selectedFavorite).toEqual(<any>{
        id: '123456',
        items: [{ id: 'test' }],
      });

      expect(component.gridOptions.dataSource).toEqual(<any>[{ id: 'test' }]);
    });

    it('should set hasFavoritesItems to true if the selectedFavorite has items', () => {
      const itemManagerFacade: ItemManagerFacade = TestBed.inject(ItemManagerFacade);
      itemManagerFacade.selectedFavorite$ = of(<any>{
        id: '123454',
        items: [{ id: 'test' }, { id: 'test2' }, { id: 'test3' }],
      });

      const fixture = TestBed.createComponent(FavoriteItemsComponent);
      fixture.detectChanges();
      expect(fixture.componentInstance.hasFavoriteItems).toEqual(true);
    });

    it('should set addItemDisabled$ to true if the selectedFavorite is a seedData item', () => {
      const itemManagerFacade: ItemManagerFacade = TestBed.inject(ItemManagerFacade);
      itemManagerFacade.selectedFavorite$ = of(<any>{
        id: '123454',
        isSeedData: true,
      });

      const fixture = TestBed.createComponent(FavoriteItemsComponent);
      fixture.detectChanges();
      expect(fixture.componentInstance.addItemsDisabled$.value).toEqual(true);
    });

    it('should set addItemDisabled$ to false if the selectedFavorite is not a seedData item', () => {
      const itemManagerFacade: ItemManagerFacade = TestBed.inject(ItemManagerFacade);
      itemManagerFacade.selectedFavorite$ = of(<any>{
        id: '123454',
        isSeedData: false,
      });

      const fixture = TestBed.createComponent(FavoriteItemsComponent);
      fixture.detectChanges();
      expect(fixture.componentInstance.addItemsDisabled$.value).toEqual(false);
    });
    describe('showAssemblies$', () => {
      [
        { industry: DiscriminatorIndustry.Electrical, region: 'US', expectedResult: true },
        { industry: DiscriminatorIndustry.Electrical, region: 'CA', expectedResult: true },
        { industry: DiscriminatorIndustry.Electrical, region: 'UK', expectedResult: false },
        { industry: DiscriminatorIndustry.Mechanical, region: 'US', expectedResult: false },
        { industry: DiscriminatorIndustry.Mechanical, region: 'CA', expectedResult: false },
        { industry: DiscriminatorIndustry.Mechanical, region: 'UK', expectedResult: false },
      ].forEach((testCase) => {
        it(`should set to ${testCase.expectedResult} if the industry is ${testCase.industry} and the region is ${testCase.region}`, () => {
          const itemManagerFacade: ItemManagerFacade = TestBed.inject(ItemManagerFacade);
          itemManagerFacade.selectedFavorite$ = of(<any>{
            id: '123454',
            industry: testCase.industry,
            region: testCase.region,
          });

          const fixture = TestBed.createComponent(FavoriteItemsComponent);
          fixture.detectChanges();

          expect(fixture.componentInstance.showAssemblies$.value).toEqual(testCase.expectedResult);
        });
      });
    });

    it('should set hasFavoritesItems to false if the selectedFavorite has noitems', () => {
      const itemManagerFacade: ItemManagerFacade = TestBed.inject(ItemManagerFacade);
      itemManagerFacade.selectedFavorite$ = of(<any>{
        id: '123454',
        items: [],
      });

      const fixture = TestBed.createComponent(FavoriteItemsComponent);
      fixture.detectChanges();
      expect(fixture.componentInstance.hasFavoriteItems).toEqual(false);
    });

    it('should set menu items to disabled on intitialisation', () => {
      expect(component.menuItemDisabled$.value).toEqual(true);
    });

    it('should create ToolbarItems', () => {
      const fixture = TestBed.createComponent(FavoriteItemsComponent);
      const component = fixture.componentInstance;

      expect(component.toolbarItems).not.toBeFalsy();
    });
  });

  describe('ngOnInit', () => {
    describe('improveFavoritesFeatureEnabled$', () => {
      [true, false].forEach((isEnabled) => {
        it(`should set improveFavoritesFeatureEnabled to ${isEnabled} when stateService.improveFavoritesFeatureEnabled$ ${isEnabled}`, () => {
          const stateService = TestBed.inject(StateService);
          spyOnProperty(stateService, 'improveFavoritesFeatureEnabled$').and.returnValue(of(isEnabled));

          component.ngOnInit();

          expect(component.improveFavoritesFeatureEnabled).toBe(isEnabled);
        });
      });

      it('should set the active toolbar item to "Library" if there is not an active toolbar item set', () => {
        const stateService = TestBed.inject(StateService);
        spyOnProperty(stateService, 'improveFavoritesFeatureEnabled$').and.returnValue(of(true));
        component.activeToolbarOption = null;
        const activeSpy = spyOn(component, 'onActiveToolbarItemChange');

        component.ngOnInit();

        expect(activeSpy).toHaveBeenCalledWith(FavoriteToolbarOptions.Library);
      });

      it('should NOT set the active toolbar item to "Library" if the toolbar has an active item', () => {
        const stateService = TestBed.inject(StateService);
        spyOnProperty(stateService, 'improveFavoritesFeatureEnabled$').and.returnValue(of(true));
        component.activeToolbarOption = FavoriteToolbarOptions.Assemblies;
        const activeSpy = spyOn(component, 'onActiveToolbarItemChange');

        component.ngOnInit();

        expect(activeSpy).not.toHaveBeenCalled();
      });
    });

    it('should call addFavoriteListItemFromContentSearch when a search item is added', () => {
      const favoritesService: FavoritesService = TestBed.inject(FavoritesService);
      const itemManagerFacade: ItemManagerFacade = TestBed.inject(ItemManagerFacade);
      itemManagerFacade.selectedFavorite$ = of(<any>{
        id: '123456',
        items: [{ id: '123456' }, { id: '6789474' }],
      });

      const addfavoriteItemSpy = spyOn(favoritesService, 'addFavoriteListItemFromContentSearch').and.callFake(() => {});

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

      const fixture = TestBed.createComponent(FavoriteItemsComponent);
      fixture.componentInstance.onContentSearchReady(options);
      fixture.detectChanges();

      addItemSubject.next(searchItemAdded);

      expect(addfavoriteItemSpy).toHaveBeenCalledWith('123456', searchItemAdded, 2);
    });
  });

  describe('ngOnDestroy', () => {
    it('should unsubscribe', () => {
      const unsubscribeSpy = spyOn(component.unsubscribe, 'next');

      component.ngOnDestroy();

      expect(unsubscribeSpy).toHaveBeenCalled();
    });
  });

  describe('closePanel', () => {
    it('should set isAddItemPanelVisible to false', () => {
      component.isAddItemPanelVisible = true;
      component.closePanel();
      expect(component.isAddItemPanelVisible).toBe(false);
    });

    it('should emit a close event', () => {
      spyOn(component.close, 'emit');
      component.closePanel();
      expect(component.close.emit).toHaveBeenCalledWith(true);
    });
  });

  describe('addItem', () => {
    it('should set isAddItemPanelVisible to true', () => {
      component.isAddItemPanelVisible = false;
      component.gridOptions.toolbarOptions.items[1].itemClicked(component.addItem());
      expect(component.isAddItemPanelVisible).toBe(true);
    });
  });

  describe('getCreateItemTooltip', () => {
    it('should get the seed tooltip for create if isSeedData is true', () => {
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate').and.returnValue('test');

      component.selectedFavorite = { isSeedData: true } as any;

      const result = component.getCreateItemTooltip();

      expect(translateSpy).toHaveBeenCalledWith('itemManagerFeature.favorites.seed.disabledButton');
      expect(translateSpy).toHaveBeenCalledTimes(1);
      expect(result).toEqual('test');
    });

    it('should not call translate for create if isSeedData is false', () => {
      const translateService = TestBed.inject(TranslocoService);
      const translateSpy = spyOn(translateService, 'translate').and.returnValue('test');

      component.selectedFavorite = { isSeedData: false } as any;

      const result = component.getCreateItemTooltip();

      expect(translateSpy).not.toHaveBeenCalled();
      expect(result).toBeNull();
    });
  });

  describe('onSliderPanelClicked', () => {
    it('should call closePanel if the target id is favoriteItemsSearch', () => {
      const closeSpy = spyOn(component, 'closePanel');
      const event = { target: { id: 'favoriteItemsSearch' } };
      component.onSliderPanelClicked(event);
      expect(closeSpy).toHaveBeenCalled();
    });

    it('should NOT call closePanel if the target id is NOT favoriteItemsSearch', () => {
      const closeSpy = spyOn(component, 'closePanel');
      const event = { target: { id: 'test' } };
      component.onSliderPanelClicked(event);
      expect(closeSpy).not.toHaveBeenCalled();
    });
  });

  describe('clearSelectedItem', () => {
    it('should set selectedFavoriteItem to null', () => {
      const facadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      spyOn(facadeStub, 'setSelectedItem');
      component.selectedFavoriteItem = <any>{};

      component.clearSelectedItem(true);

      expect(component.selectedFavoriteItem).toBeNull();
    });

    it('should deselect rows in the grid', () => {
      const facadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      spyOn(facadeStub, 'setSelectedItem');
      component.mepGrid = <any>{
        dxGrid: {
          instance: { deselectAll() {} },
        },
      };
      const gridSpy = spyOn(component.mepGrid.dxGrid.instance, 'deselectAll');

      component.clearSelectedItem(true);

      expect(gridSpy).toHaveBeenCalled();
    });

    it('should set menuItemDisabled value to true', () => {
      component.menuItemDisabled$.next(false);
      component.clearSelectedItem(true);

      expect(component.menuItemDisabled$.value).toEqual(true);
    });
  });

  describe('editItem', () => {
    it('should throw not implemented error', () => {
      const fixture = TestBed.createComponent(FavoriteItemsComponent);
      const component = fixture.componentInstance;

      expect(component.editItem).toThrowError('Method not implemented.');
    });
  });

  describe('deleteItem', () => {
    it('should call itemManagerFacade.deleteFavoriteitem(), and clearSelectedItem()', () => {
      component.selectedFavorite = <any>{ id: 'asdf' };
      component.selectedFavoriteItem = <any>{ id: 'qwerty' };
      const facadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      const facadeSpy = spyOn(facadeStub, 'deleteFavoriteItem');
      const clearSpy = spyOn(component, 'clearSelectedItem');

      component.gridOptions.toolbarOptions.items[0].itemClicked(component.deleteItem());

      expect(facadeSpy).toHaveBeenCalledWith('asdf', 'qwerty');
      expect(clearSpy).toHaveBeenCalled();
    });
  });

  describe('onFavoriteItemSelected', () => {
    it('should call itemManagerFacade.setSelectedItem(), and set selectedFavoriteItem', () => {
      const mockSelection = <any>[{ id: 'qwerty42' }, { id: 'qwerty41' }];
      const facadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      const facadeSpy = spyOn(facadeStub, 'setSelectedItem');

      component.selectedFavoriteItem = null;

      component.onFavoriteItemSelected(mockSelection);

      expect(facadeSpy).toHaveBeenCalledWith('qwerty42');
      expect(component.selectedFavoriteItem.id).toEqual('qwerty42');
    });

    it('should set is menuItemDisabled$ value to true if the isSeedData of the parent list is true', () => {
      const mockSelection = <any>[{ id: 'qwerty42' }, { id: 'qwerty41' }];
      component.selectedFavorite = <any>{ isSeedData: false };

      component.onFavoriteItemSelected(mockSelection);

      expect(component.menuItemDisabled$.value).toEqual(false);
    });

    it('should set is menuItemDisabled$ value to false if the isSeedData of the parent list is false', () => {
      const mockSelection = <any>[{ id: 'qwerty42' }, { id: 'qwerty41' }];
      component.selectedFavorite = <any>{ isSeedData: true };

      component.onFavoriteItemSelected(mockSelection);

      expect(component.menuItemDisabled$.value).toEqual(true);
    });

    it('should set is menuItemDisabled$ value to false if the isSeedData of the parent list is null', () => {
      const mockSelection = <any>[{ id: 'qwerty42' }, { id: 'qwerty41' }];
      component.selectedFavorite = <any>{ isSeedData: null };

      component.onFavoriteItemSelected(mockSelection);

      expect(component.menuItemDisabled$.value).toEqual(false);
    });
  });

  describe('populateNavItems', () => {
    it('should build correct breadcrumbs list and call itemManagerFacade ', () => {
      const facadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      const facadeSpy = spyOn(facadeStub, 'setBreadcrumbs');
      component.selectedFavorite = <any>{
        name: 'Test List',
        id: 'test_id',
      };
      component.populateNavItems();

      const expectedCrumbs = [
        {
          name: 'itemManagerFeature.favorites.favoriteLists',
          path: '/mycontent/favorites',
        },
        {
          name: 'Test List',
          path: '/mycontent/favorites/test_id',
        },
      ];

      expect(facadeSpy).toHaveBeenCalledWith(expectedCrumbs);
    });
  });

  describe('importFiles', () => {
    it('should throw not implemented error', () => {
      fixture = TestBed.createComponent(FavoriteItemsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
      expect(component.importFiles).toThrowError('Method not implemented.');
    });
  });

  describe('onActiveToolbarItemChange', () => {
    it('should set the activeToolbarOption', () => {
      component.activeToolbarOption = FavoriteToolbarOptions.Assemblies;

      component.onActiveToolbarItemChange(FavoriteToolbarOptions.Library);

      expect(component.activeToolbarOption).toBe(FavoriteToolbarOptions.Library);
    });
  });
  
  describe('onSelectionChanged', () => {
    it('selectedRows should contain the selected row', () => {
      const fixture = TestBed.createComponent(FavoriteItemsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const emits = [];
      component.selectedRows.subscribe(value => emits.push(value));
      component.gridOptions.onSelectionChanged({ selectedRowsData: [{ id: '1' }] } as any);

      expect(component.selectedRows.getValue()).toEqual([{ id: '1' }] as any);
    });

    it('selectedRows should be empty if no row selected', () => {
      const fixture = TestBed.createComponent(FavoriteItemsComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const emits = [];
      component.selectedRows.subscribe(value => emits.push(value));
      component.gridOptions.onSelectionChanged({ selectedRowData: [] } as any);

      expect(component.selectedRows.getValue()).toEqual([] as any)
    });
  });
});
