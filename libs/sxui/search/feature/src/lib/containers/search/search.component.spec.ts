/* tslint:disable:no-unused-variable */
import { async, ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { SearchComponent } from './search.component';
import { StateService } from '../../application-services/state.service';
import { of, Subject } from 'rxjs';
import { TRANSLOCO_CONFIG, TRANSLOCO_SCOPE, TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import {
  featureScopeLoader,
  featureScopeName
} from '../../../../../../../hcui/takeoff/assemblies/ui/src/lib/transloco.scope';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { ContentSearchOptions } from '@hcworkspace/shared/content/unified-search/feature';
import { BomLineInterface } from './bom-line.interface';
import { Router } from '@angular/router';
import { MockService } from 'ng-mocks';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

describe('SearchComponent', () => {
  let component: SearchComponent;
  let fixture: ComponentFixture<SearchComponent>;
  const routerStub = MockService(Router);

  const facadeStub = {
    get selectedBom$() {
      return of({
        id: '123',
      });
    },

    isAddNewBomLinesSuccess$: of(true),

    get isAddNewBomLinesFailure$() {
      return of(false);
    },

    get selectedProject$() {
      return of([]);
    },

    get searchOpenedFromBomPage$() {
      return of(false);
    },

    addNewBomLines() {
      return of([]);
    },
    openSearchPageFromBomItem() {},
  };

  const stateServiceStub = {
    get isSearchItemEnabled$() {
      return of();
    },
    get searchProviderConfigs$() {
      return of();
    },
  };

  const toastServiceStub = MockService(MepToastService, {
    success: () => {},
    error: () => {}
  });

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.forRoot()],
      declarations: [SearchComponent],
      providers: [
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: SxuiProjectsFacade, useFactory: () => facadeStub },
        { provide: Router, useFactory: () => routerStub },
        { provide: MepToastService, useFactory: () => toastServiceStub },
        {
          provide: TRANSLOCO_SCOPE,
          useValue: {
            scope: featureScopeName,
            loader: featureScopeLoader,
          },
          multi: true,
        },
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();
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
      priceQuantity: 123,
      itemType: 'ProductType',
      size: 'Size',
      id: '123',
    };

    fixture.componentInstance.bomId = '123';

    expect(fixture.componentInstance.mapModel(item)).toEqual({
      Description: item.itemDescription,
      Catalog: item.catalogNumber,
      ManufacturerName: item.manufacturerName,
      PriceQuantity: item.priceQuantity,
      ProductType: item.itemType,
      Size: item.size,
      CrossReferences: [
        {
          Source: 'CatalogNumber',
          Identifier: 'Catalog',
        },
        {
          Source: 'Topaz',
          Identifier: '123',
        },
      ],
    });
  });

  describe('add new bom lines flow', () => {
    const searchItemAdded = {
      providerKey: '',
      data: [
        {
          itemDescription: 'itemDescription',
          catalogNumber: 'Catalog',
          manufacturerName: 'ManufacturerName',
          priceQuantity: 123,
          itemType: 'ProductType',
          size: 'Size',
          id: '123',
        },
      ],
    };

    const item = {
      itemDescription: 'itemDescription',
      catalogNumber: 'Catalog',
      manufacturerName: 'ManufacturerName',
      priceQuantity: 123,
      itemType: 'ProductType',
      size: 'Size',
      id: '123',
    };

    const mapped = {
      Description: item.itemDescription,
      Catalog: item.catalogNumber,
      ManufacturerName: item.manufacturerName,
      PriceQuantity: item.priceQuantity,
      ProductType: item.itemType,
      Size: item.size,
      CrossReferences: [
        {
          Source: 'CatalogNumber',
          Identifier: 'Catalog',
        },
        {
          Source: 'Topaz',
          Identifier: '123',
        },
      ],
    } as BomLineInterface;

    it('should call addNewBomLines when a search item is added from a BOM page', () => {
      const fixture = TestBed.createComponent(SearchComponent);
      const addNewBomLines = spyOn(fixture.componentInstance, 'addNewBomLines');

      fixture.componentInstance.bomId = '123';

      const addItemSubject = new Subject();
      const options = new ContentSearchOptions();
      options.api = <any>{
        events: {
          searchItemsAdded$: addItemSubject.asObservable(),
        },
      };

      fixture.componentInstance.onContentSearchReady(options);
      fixture.componentInstance.searchOpenedFromBomPage = true;

      addItemSubject.next(searchItemAdded);

      expect(addNewBomLines).toHaveBeenCalledWith('123', [mapped]);
    });

    it('should call addNewBomLines when a search item is added directly from a search page', () => {
      const fixture = TestBed.createComponent(SearchComponent);
      const addNewBomLines = spyOn(fixture.componentInstance, 'addNewBomLines');
      const openDialogSpy = spyOn(fixture.componentInstance, 'openAddItemsPopup');

      fixture.componentInstance.bomId = '123';

      const addItemSubject = new Subject();
      const options = new ContentSearchOptions();
      options.api = <any>{
        events: {
          searchItemsAdded$: addItemSubject.asObservable(),
        },
      };

      fixture.componentInstance.onContentSearchReady(options);

      addItemSubject.next(searchItemAdded);

      expect(addNewBomLines).not.toHaveBeenCalled();
      expect(openDialogSpy).toHaveBeenCalled();
    });
  });

  it('addNewBomLines should call facade.addNewBomLines()', () => {
    const fixture = TestBed.createComponent(SearchComponent);
    const facadeService: SxuiProjectsFacade = TestBed.inject(SxuiProjectsFacade);
    const addNewBomLines = spyOn(facadeService, 'addNewBomLines');
    fixture.componentInstance.bomId = '123';
    const mapped = {
      Description: 'itemDescription',
      Catalog: 'Catalog',
      ManufacturerName: 'ManufacturerName',
      PriceQuantity: 123,
      ProductType: 'ProductType',
      Size: 'Size',
      CrossReferences: [
        {
          Source: 'Catalog',
          Identifier: '123',
        },
        {
          Source: 'Topaz',
          Identifier: '123',
        },
      ],
    } as BomLineInterface;

    fixture.componentInstance.addNewBomLines('123', [mapped]);

    expect(addNewBomLines).toHaveBeenCalledWith('123', [mapped]);
  });

  describe('addNewBomLinesFromPopup', () => {
    const item = {
      itemDescription: 'itemDescription',
      catalogNumber: 'Catalog',
      manufacturerName: 'ManufacturerName',
      priceQuantity: 123,
      itemType: 'ProductType',
      size: 'Size',
      id: '123',
    };

    const mapped = {
      Description: item.itemDescription,
      Catalog: item.catalogNumber,
      ManufacturerName: item.manufacturerName,
      PriceQuantity: item.priceQuantity,
      ProductType: item.itemType,
      Size: item.size,
      CrossReferences: [
        {
          Source: 'CatalogNumber',
          Identifier: 'Catalog',
        },
        {
          Source: 'Topaz',
          Identifier: '123',
        },
      ],
    } as BomLineInterface;

    it('should call addNewBomLines on function call', () => {
      const addNewBomLinesSpy = spyOn(component, 'addNewBomLines');
      const bomId = 'testId';
      component.selectedBomLines = [mapped];
      fixture.detectChanges()

      component.addNewBomLinesFromPopup(bomId);

      expect(addNewBomLinesSpy).toHaveBeenCalledWith(bomId, component.selectedBomLines);
    });
  });

  describe('isAddNewBomLinesSuccess$ subscription', () => {
    it('should show success toaster', fakeAsync(() => {
      let isAddNewBomLinesSuccess$: Subject<any> = new Subject<any>;
      const projectsFacade = TestBed.inject(SxuiProjectsFacade);

      projectsFacade.isAddNewBomLinesSuccess$ = isAddNewBomLinesSuccess$.asObservable();
      const toastService = TestBed.inject(MepToastService);
      toastService.success = jasmine.createSpy('success');
      component.ngOnInit();
      isAddNewBomLinesSuccess$.next()
      tick()
      expect(toastServiceStub.success).toHaveBeenCalledWith(`en.${component.translationScopeSelector}.search.addBomLineSuccess`, 'addBomLineSuccessToast');
    }));
  });

  describe('openAddItemsPopup', () => {
    it('should set isAddBomLinesPopupVisible to true', () => {
      component.openAddItemsPopup();

      expect(component.isAddBomLinesPopupVisible).toBe(true);
    });
  });

  describe('closeAddItemsPopup', () => {
    it('should set isAddBomLinesPopupVisible to false', () => {
      component.closeAddItemsPopup();

      expect(component.isAddBomLinesPopupVisible).toBe(false);
    });
  });

  describe('openAddBomPopup', () => {
    it('should close add items popup and set isAddBomPopupVisible to true', () => {
      spyOn(component, 'closeAddItemsPopup');

      component.openAddBomPopup();

      expect(component.closeAddItemsPopup).toHaveBeenCalled();
      expect(component.isAddBomPopupVisible).toBe(true);
    });
  });

  describe('closeAddBomPopup', () => {
    it('should set isAddBomPopupVisible to false', () => {
      component.closeAddBomPopup();

      expect(component.isAddBomPopupVisible).toBe(false);
    });
  });

  describe('setupAddSearchItemTooltip', () => {
    it('should set tooltip visibility to true and add wordings', () => {
      component.setupAddSearchItemTooltip();

      expect(fixture.componentInstance.contentSearchOptions.actions.addSearchItem.isTooltipVisible).toBeTruthy()
      expect(fixture.componentInstance.contentSearchOptions.actions.addSearchItem.tooltipDisabledText)
        .toEqual(`en.${component.translationScopeSelector}.search.addTooltipDisabledText`)
      expect(fixture.componentInstance.contentSearchOptions.actions.addSearchItem.tooltipEnabledText)
        .toEqual(`en.${component.translationScopeSelector}.search.addTooltipEnabledText`)
    });
  });
});
