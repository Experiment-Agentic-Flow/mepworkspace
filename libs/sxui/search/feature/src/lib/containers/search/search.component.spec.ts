/* tslint:disable:no-unused-variable */
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { SearchComponent } from './search.component';
import { StateService } from '../../application-services/state.service';
import {of, Subject} from 'rxjs';
import {
  TranslocoTestingModule,
  TRANSLOCO_CONFIG,
  TRANSLOCO_SCOPE
} from '@ngneat/transloco';
import {TranslocoLocaleModule} from '@ngneat/transloco-locale';
import {
  featureScopeLoader,
  featureScopeName
} from '../../../../../../../hcui/takeoff/assemblies/ui/src/lib/transloco.scope';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import {FavoritesService} from "@hcworkspace/hcui/item-manager/data-access";
import {ContentSearchOptions} from "@hcworkspace/shared/content/unified-search/feature";

describe('SearchComponent', () => {
  let component: SearchComponent;
  let fixture: ComponentFixture<SearchComponent>;

  const facadeStub = {
    get selectedBom$() {
      return of({
        id: '123'
      })
    },

    get isUpdatedBomComponentsSuccess$() {
      return of(true)
    },

    updateBomComponents() {
      return of([])
    }
  }

  const stateServiceStub = {
    get isSearchItemEnabled$() {
      return of();
    },
    get searchProviderConfigs$() {
      return of();
    },
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.forRoot()],
      declarations: [ SearchComponent ],
      providers: [
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: SxuiProjectsFacade, useFactory: () => facadeStub },

        {
          provide: TRANSLOCO_SCOPE,
          useValue: {
            scope: featureScopeName,
            loader: featureScopeLoader,
          },
          multi: true,
        },
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set provider false', () => {
    expect(component.contentSearchOptions.search.hideProviderDropdown).toBeTruthy();
  });

  it('should configure the search add button text for sxui', () => {
    const fixture = TestBed.createComponent(SearchComponent);

    expect(fixture.componentInstance.contentSearchOptions.actions.addSearchItem.text).toEqual('');
  });

  it('should add the content search configuration for each content provider', () => {
    const stateService: StateService = TestBed.inject(StateService);
    spyOnProperty(stateService, 'searchProviderConfigs$').and.returnValue(
      of(<any>[
        { id: '1', contentSearchConfig: { providerKey: 'first' } },
        { id: '2', contentSearchConfig: { providerKey: 'second' } },
      ])
    );

    const fixture = TestBed.createComponent(SearchComponent);
    fixture.detectChanges();

    expect(fixture.componentInstance.contentSearchOptions.providers).toEqual(<any>[
      { id: '1', contentSearchConfig: { providerKey: 'first' } },
      { id: '2', contentSearchConfig: { providerKey: 'second' } },
    ]);
  });

  it('should correctly map property', () => {
    const fixture = TestBed.createComponent(SearchComponent);

    const item = {
      itemDescription: 'itemDescription',
      catalogNumber: 'Catalog',
      manufacturerName: 'ManufacturerName',
      priceQuantity: 'PriceQuantity',
      itemType: 'ProductType',
      size: 'Size',
    }

    fixture.componentInstance.bomId = '123'

    expect(fixture.componentInstance.mapModel(item)).toEqual({
      Description: item.itemDescription,
      Catalog: item.catalogNumber,
      ManufacturerName: item.manufacturerName,
      PriceQuantity: item.priceQuantity,
      ProductType: item.itemType,
      Size: item.size,
      CrossReferences: [{
        Source: 'Topaz',
        Identifier: '123'
      },{
        Source: 'Topaz',
        Identifier: '123'
      }]
    })
  })

  it('should call updateBomComponents when a search item is added', () => {
    const fixture = TestBed.createComponent(SearchComponent);
    const addNewBomLine = spyOn(fixture.componentInstance, 'addNewBomLine');

    fixture.componentInstance.bomId = '123';

    const addItemSubject = new Subject();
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
          itemDescription: 'itemDescription',
          catalogNumber: 'Catalog',
          manufacturerName: 'ManufacturerName',
          priceQuantity: 'PriceQuantity',
          itemType: 'ProductType',
          size: 'Size',
        },
      ],
    };

    const item = {
      itemDescription: 'itemDescription',
      catalogNumber: 'Catalog',
      manufacturerName: 'ManufacturerName',
      priceQuantity: 'PriceQuantity',
      itemType: 'ProductType',
      size: 'Size',
    }

    const mapped = {
      Description: item.itemDescription,
      Catalog: item.catalogNumber,
      ManufacturerName: item.manufacturerName,
      PriceQuantity: item.priceQuantity,
      ProductType: item.itemType,
      Size: item.size,
      CrossReferences: [{
        Source: 'Topaz',
        Identifier: '123'
      },{
        Source: 'Topaz',
        Identifier: '123'
      }]
    }

    fixture.componentInstance.onContentSearchReady(options);

    addItemSubject.next(searchItemAdded);

    expect(addNewBomLine).toHaveBeenCalledWith('123', [mapped]);
  });

  it('updateBomComponents should call facade.updateComponent()', () => {
    const fixture = TestBed.createComponent(SearchComponent);
    const facadeService: SxuiProjectsFacade = TestBed.inject(SxuiProjectsFacade);
    const addNewBomLine = spyOn(facadeService, 'addNewBomLine')
    fixture.componentInstance.bomId = '123';
    const mapped = {
      Description: 'itemDescription',
      Catalog: 'Catalog',
      ManufacturerName: 'ManufacturerName',
      PriceQuantity: 'PriceQuantity',
      ProductType: 'ProductType',
      Size: 'Size',
      CrossReferences: [{
        Source: 'Topaz',
        Identifier: '123'
      },{
        Source: 'Topaz',
        Identifier: '123'
      }]
    }

    fixture.componentInstance.addNewBomLine('123', [mapped]);

    expect(addNewBomLine).toHaveBeenCalledWith('123', [mapped]);
  });
});
