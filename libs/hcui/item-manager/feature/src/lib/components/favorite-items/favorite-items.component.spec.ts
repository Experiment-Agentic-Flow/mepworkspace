import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { ItemManagerFacade } from '@hcworkspace/hcui/item-manager/data-access';
import { ContentSearchService } from '@hcworkspace/shared/content-search/feature';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MEPToolbarItem } from '@hcworkspace/hcui/shared/ui';
import { of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { FavoriteItemsComponent } from './favorite-items.component';

describe('FavoriteItemsComponent', () => {
  let component: FavoriteItemsComponent;
  let fixture: ComponentFixture<FavoriteItemsComponent>;

  beforeEach(async () => {
    const itemManagerFacadeStub = <any>{
      toolbarItems$: of({}),
      setToolbarItems(toolbarItems: MEPToolbarItem[]) {},
      setSelectedArea() {},
      setSelectedItem(item: any) {}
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
      get contentProviders$() {
        return of();
      },
    };

    const contentSearchServiceStub = {
      options: {
        persistSearchState: false,
        actions: {
          addSearchItem: {},
        },
      },
      addSearchProviders() {},
      addSearchProvider() {},
      events: {
        get searchItemAdded$() {
          return of({
            providerKey: '',
            data: {
              id: 'id',
            },
          });
        },
      },
    };

    await TestBed.configureTestingModule({
      imports: [FormsModule, TranslocoTestingModule],
      declarations: [FavoriteItemsComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: ItemManagerFacade, useFactory: () => itemManagerFacadeStub },
        { provide: StateService, useFactory: () => itemManagerStateService },
        { provide: ContentSearchService, useFactory: () => contentSearchServiceStub },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FavoriteItemsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should add the content search configuration for each content provider', () => {
    const stateService: StateService = TestBed.inject(StateService);
    spyOnProperty(stateService, 'contentProviders$').and.returnValue(
      of(<any>[
        { id: '1', contentSearchConfig: { providerKey: 'first' } },
        { id: '2', contentSearchConfig: { providerKey: 'second' } },
      ])
    );

    const contentSearchService: ContentSearchService = TestBed.inject(ContentSearchService);
    const addSearchProvidersSpy = spyOn(contentSearchService, 'addSearchProviders').and.callFake(() => {});

    const fixture = TestBed.createComponent(FavoriteItemsComponent);
    fixture.detectChanges();

    expect(addSearchProvidersSpy).toHaveBeenCalledWith([{ providerKey: 'first' }, { providerKey: 'second' }]);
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
      component.addItem();
      expect(component.isAddItemPanelVisible).toBe(true);
    });
  });

  describe('setToolbarItems', () => {
    it('should call itemManagerFacade.setToolbarItems', () => {
      const facadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      const facadeSpy = spyOn(facadeStub, 'setToolbarItems');
      component.setToolbarItems();
      expect(facadeSpy).toHaveBeenCalled();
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
    it('should call itemManagerFacade.setSelectedItem', () => {
      const facadeStub = <ItemManagerFacade>TestBed.inject(ItemManagerFacade);
      const facadeSpy = spyOn(facadeStub, 'setSelectedItem');
      component.clearSelectedItem();
      expect(facadeSpy).toHaveBeenCalled();
    });
  });
});
