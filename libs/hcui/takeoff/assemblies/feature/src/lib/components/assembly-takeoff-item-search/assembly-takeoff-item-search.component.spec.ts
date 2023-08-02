import { ChangeDetectionStrategy, Component, ContentChildren, forwardRef, QueryList, TemplateRef } from '@angular/core';
import { ComponentFixture, fakeAsync, flush, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG, TranslocoService } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { TakeoffToolbarComponent, ToolbarOptions } from '@hcworkspace/takeoff/estimate/ui';
import { ContentSearchComponent } from '@hcworkspace/shared/content/unified-search/feature';
import { AssemblyTakeoffItemSearchComponent } from './assembly-takeoff-item-search.component';
import { TakeoffAssembliesFeatureStateServiceInterface } from '../../application-services/state.service';
import { of } from 'rxjs';
import { By } from '@angular/platform-browser';
import { CustomItemGridComponent } from '@hcworkspace/hcui/takeoff/custom-items/feature';
import {
  SliderPanelComponent,
  SliderPanelTestDoubleComponent,
} from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { Store } from '@ngrx/store';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';

describe('AssemblyTakeoffItemSearchComponent', () => {
  beforeEach(waitForAsync(() => {
    const storeStub = {
      select: () => of(),
      dispatch: jasmine.createSpy('Store.dispatch'),
      pipe: () => of(),
    };

    const toastServiceStub = {
      success: () => {},
      error: () => {},
    };

    const takeoffAssembliesFeatureStateServiceInterfaceStub = MockService(
      TakeoffAssembliesFeatureStateServiceInterface
    );
    takeoffAssembliesFeatureStateServiceInterfaceStub.favoritesSearchProviderConfigs$ = of(<any>[
      { provideName: 'library' },
      { provideName: 'topaz' },
    ]);

    takeoffAssembliesFeatureStateServiceInterfaceStub.librarySearchProviderConfigs$ = of(<any>[
      { provideName: 'library' },
    ]);

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [
        AssemblyTakeoffItemSearchComponent,
        SliderPanelTestDoubleComponent,
        MockComponent(TakeoffToolbarComponent),
        MockComponent(ContentSearchComponent),
        MockComponent(CustomItemGridComponent),
      ],
      providers: [
        { provide: Store, useFactory: () => storeStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        {
          provide: TakeoffAssembliesFeatureStateServiceInterface,
          useFactory: () => takeoffAssembliesFeatureStateServiceInterfaceStub,
        },
        { provide: ToastService, useFactory: () => toastServiceStub },

      ],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(AssemblyTakeoffItemSearchComponent);
    fixture.detectChanges();

    expect(fixture.componentInstance).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should set the translated text for the add button', () => {
      const fixture = TestBed.createComponent(AssemblyTakeoffItemSearchComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      expect(component.libraryContentSearchOptions.actions.addSearchItem.text).toEqual(
        'en.assembliesTakeoffFeature.assemblyItemSearch.add'
      );
    });

    it('should set the providers for libraryContentSearchOptions', () => {
      const fixture = TestBed.createComponent(AssemblyTakeoffItemSearchComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      expect(component.libraryContentSearchOptions.providers).toEqual(<any>[{ provideName: 'library' }]);
    });

    it('should set the providers for favoritesContentSearchOptions', () => {
      const fixture = TestBed.createComponent(AssemblyTakeoffItemSearchComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      expect(component.favoritesContentSearchOptions.providers).toEqual(<any>[
        { provideName: 'library' },
        { provideName: 'topaz' },
      ]);
    });
  });

  describe('onCloseAssemblyItemSearch', () => {
    it('should emit closeAssemblyItemSearch', () => {
      const fixture = TestBed.createComponent(AssemblyTakeoffItemSearchComponent);
      const component = fixture.componentInstance;
      spyOn(component.closeAssemblyItemSearch, 'emit');

      component.onCloseAssemblyItemSearch();

      expect(component.closeAssemblyItemSearch.emit).toHaveBeenCalled();
    });
  });

  describe('Takeoff Toolbar', () => {
    let takeoffToolbarComponent: TakeoffToolbarComponent;
    let fixture: ComponentFixture<AssemblyTakeoffItemSearchComponent>;

    beforeEach(() => {
      TestBed.inject(Store);
      fixture = TestBed.createComponent(AssemblyTakeoffItemSearchComponent);
      fixture.detectChanges();
      takeoffToolbarComponent = fixture.debugElement
        .query(By.directive(TakeoffToolbarComponent))
        .injector.get(TakeoffToolbarComponent);
    });

    it('should not show the favorites tab', () => {
      expect(takeoffToolbarComponent.showFavoritesTakeoff).toBeFalsy();
    });

    it('should not show the audit trail tab', () => {
      expect(takeoffToolbarComponent.showAuditTrail).toBeFalsy();
    });

    it('should set the library search as default active tab', () => {
      expect(takeoffToolbarComponent.activeToolbarItem).toEqual(ToolbarOptions.Search);
    });

    it('should set library search as active tab when library search tab clicked', () => {
      takeoffToolbarComponent.searchClicked.emit(ToolbarOptions.Search);
      fixture.detectChanges();

      expect(takeoffToolbarComponent.activeToolbarItem).toEqual(ToolbarOptions.Search);
    });

    it('should set custom item as active tab when custom item tab clicked', () => {
      takeoffToolbarComponent.addCustomItemClicked.emit(ToolbarOptions.CustomItem);
      fixture.detectChanges();

      expect(takeoffToolbarComponent.activeToolbarItem).toEqual(ToolbarOptions.CustomItem);
    });

    it('should set favorites as active tab when favorites tab clicked', () => {
      takeoffToolbarComponent.favoritesTakeoffClicked.emit(ToolbarOptions.Favorites);
      fixture.detectChanges();

      expect(takeoffToolbarComponent.activeToolbarItem).toEqual(ToolbarOptions.Favorites);
    });
  });

  describe('onTakeoffToolbarItemClick', () => {
    beforeEach(() => {
      TestBed.inject(Store);
    });

    it('should emit the current toolbar option and clear the selected custom items', () => {
      const fixture = TestBed.createComponent(AssemblyTakeoffItemSearchComponent);
      const component = fixture.componentInstance;
      component.selectedCustomItems = [<any>{ id: '1234' }];

      const emits = [];
      component.activeToolbarItem$.subscribe((option) => emits.push(option));

      component.onTakeoffToolbarItemClick(ToolbarOptions.Favorites);

      expect(emits[1]).toEqual(ToolbarOptions.Favorites);
      expect(component.selectedCustomItems.length).toEqual(0);
    });
  });
  describe('clickOnOutsideOfSliderPanel', () => {
    it('should call onCloseAssemblyItemSearch if the mouse event current target is equal to the target', () => {
      const fixture = TestBed.createComponent(AssemblyTakeoffItemSearchComponent);
      const component = fixture.componentInstance;
      spyOn(component, 'onCloseAssemblyItemSearch');

      component.clickOnOutsideOfSliderPanel(<any>{ currentTarget: 1, target: 1 });

      expect(component.onCloseAssemblyItemSearch).toHaveBeenCalled();
    });

    it('should not call onCloseAssemblyItemSearch if the mouse event current target is not equal to the target', () => {
      const fixture = TestBed.createComponent(AssemblyTakeoffItemSearchComponent);
      const component = fixture.componentInstance;
      spyOn(component, 'onCloseAssemblyItemSearch');

      component.clickOnOutsideOfSliderPanel(<any>{ currentTarget: 1, target: 2 });

      expect(component.onCloseAssemblyItemSearch).not.toHaveBeenCalled();
    });
  });

  describe('addCustomItemToAssembly', () => {
    it('should not add custom item', () => {
      TestBed.inject(Store);
      const fixture = TestBed.createComponent(AssemblyTakeoffItemSearchComponent);
      const component = fixture.componentInstance;
      spyOn((<any>component).assemblySearchItemsFacade, 'assemblyCustomItemAdded');
      component.addCustomItemToAssembly();
      expect((<any>component).assemblySearchItemsFacade.assemblyCustomItemAdded).not.toHaveBeenCalled();
    });

    it('should add custom item, show a succesful toast message and clear the current selected result', () => {
      const toastService: ToastService = TestBed.inject(ToastService);
      const successSpy = spyOn(toastService, 'success');
      const translocoService = TestBed.inject(TranslocoService);
      TestBed.inject(Store);
      const fixture = TestBed.createComponent(AssemblyTakeoffItemSearchComponent);
      const component = fixture.componentInstance;
      component.selectedCustomItems.push(<any>{ itemId: 'abc' });
      spyOn((<any>component).assemblySearchItemsFacade, 'assemblyCustomItemAdded');
      spyOn(translocoService, 'translate')
      .withArgs('assembliesTakeoffFeature.assemblyItemSearch.assemblyAddItemSuccess')
      .and.returnValue('Successfully added item to the assembly');
      spyOn(component.shouldDeselectRow,"next");

      component.addCustomItemToAssembly();

      expect((<any>component).assemblySearchItemsFacade.assemblyCustomItemAdded).toHaveBeenCalledWith(<any>{
        itemId: 'abc',
        manufacturerName: undefined,
        size: undefined,
        quantity: 1,
        materialName: undefined,
        laborHours: undefined,
        assemblyItemFrequency: 1,
        totalQuantity: 0,
      });
      expect(component.shouldDeselectRow.next).toHaveBeenCalledWith(true);
      expect(successSpy).toHaveBeenCalledWith('Successfully added item to the assembly');
    });
  });

  describe('onLibraryContentSearchReady', () => {
    it('should add library item to the assembly, show a succesful toast message and clear the current selected result', () => {
      const toastService: ToastService = TestBed.inject(ToastService);
      const successSpy = spyOn(toastService, 'success');
      const translocoService = TestBed.inject(TranslocoService);
      TestBed.inject(Store);
      const fixture = TestBed.createComponent(AssemblyTakeoffItemSearchComponent);
      const component = fixture.componentInstance;
      spyOn((<any>component).assemblySearchItemsFacade, 'assemblyLibraryItemAdded');
      const contentSearchOptions = <any>{
        api: <any>{
          events: <any>{
            searchItemsAdded$: of({data: [{id: 'abc123'}], providerKey: 'cat'}),
          },
          clearSelectedResults() {},
        },
      };
      spyOn(translocoService, 'translate')
        .withArgs('assembliesTakeoffFeature.assemblyItemSearch.assemblyAddItemSuccess')
        .and.returnValue('Successfully added item to the assembly');
      spyOn(contentSearchOptions.api, 'clearSelectedResults');
      component.onLibraryContentSearchReady(contentSearchOptions);
    
      expect(contentSearchOptions.api.clearSelectedResults).toHaveBeenCalled();
      expect(successSpy).toHaveBeenCalledWith('Successfully added item to the assembly');
      expect((<any>component).assemblySearchItemsFacade.assemblyLibraryItemAdded).toHaveBeenCalledWith('abc123', 'cat');
    });
  });

  describe('onFavoritesContentSearchReady', () => {
    it('should add favorite item to the assembly, show a succesful toast message and clear the current selected result', () => {
      const toastService: ToastService = TestBed.inject(ToastService);
      const successSpy = spyOn(toastService, 'success');
      const translocoService = TestBed.inject(TranslocoService);
      TestBed.inject(Store);
      const fixture = TestBed.createComponent(AssemblyTakeoffItemSearchComponent);
      const component = fixture.componentInstance;
      spyOn((<any>component).assemblySearchItemsFacade, 'assemblyFavoriteItemAdded');

      const contentSearchOptions = <any>{
        api: <any>{
          events: <any>{
            searchItemsAdded$: of({ data: [{ sourceId: 'abc456', source: 'cat' }] }),
          },
          clearSelectedResults() {},
        },
      };
      spyOn(contentSearchOptions.api, 'clearSelectedResults');
      spyOn(translocoService, 'translate')
        .withArgs('assembliesTakeoffFeature.assemblyItemSearch.assemblyAddItemSuccess')
        .and.returnValue('Successfully added item to the assembly');

      component.onFavoritesContentSearchReady(contentSearchOptions);

      expect(contentSearchOptions.api.clearSelectedResults).toHaveBeenCalled();
      expect(successSpy).toHaveBeenCalledWith('Successfully added item to the assembly');
      expect((<any>component).assemblySearchItemsFacade.assemblyFavoriteItemAdded).toHaveBeenCalledWith(
        'abc456',
        'cat'
      );
    });
  });

  describe('onCustomItemSelectionChanged', () => {
    it('should set the selectedCustomItems', () => {
      TestBed.inject(Store);
      const fixture = TestBed.createComponent(AssemblyTakeoffItemSearchComponent);
      const component = fixture.componentInstance;
      component.selectedCustomItems = null;

      component.onCustomItemSelectionChanged(<any>['test', 'test2']);

      expect(component.selectedCustomItems).toEqual(<any>['test', 'test2']);
    });
  });

  describe('ngOnDestroy', () => {
    it('should unsubscribe observables', () => {
      const fixture = TestBed.createComponent(AssemblyTakeoffItemSearchComponent);
      const component = fixture.componentInstance;
      const unsubscribeSpy = spyOn(component.unsubscribe$, 'next');

      fixture.detectChanges();

      component.ngOnDestroy();

      expect(unsubscribeSpy).toHaveBeenCalled();
    });
  });

  describe('Slider Panel', () => {
    let sliderPanelComponent: SliderPanelComponent;
    let fixture: ComponentFixture<AssemblyTakeoffItemSearchComponent>;

    beforeEach(() => {
      TestBed.inject(Store);
      fixture = TestBed.createComponent(AssemblyTakeoffItemSearchComponent);
      fixture.detectChanges();
      sliderPanelComponent = fixture.debugElement
        .query(By.directive(SliderPanelComponent))
        .injector.get(SliderPanelComponent);
    });

    it('should open slider panel from bottom', () => {
      expect(sliderPanelComponent.slideDirection).toEqual('bottom');
    });

    it('should show slider panel upto 70% height of screen', () => {
      expect(sliderPanelComponent.panelHeight).toEqual('70%');
    });

    it('should show slider panel upto 100% width of screen', () => {
      expect(sliderPanelComponent.panelWidth).toEqual('100%');
    });

    it('should slider panel show the close button', () => {
      expect(sliderPanelComponent.showCloseBtn).toBeTruthy();
    });

    it('should not hide the slider panel header', () => {
      expect(sliderPanelComponent.isHeaderHidden).toBeFalsy();
    });

    it("should close slider panel when slider panel's close icon clicked", () => {
      const component = fixture.componentInstance;
      spyOn(component.closeAssemblyItemSearch, 'emit');

      sliderPanelComponent.close.emit();

      expect(component.closeAssemblyItemSearch.emit).toHaveBeenCalled();
    });
  });

  describe('clickOnOutsideOfSliderPanel', () => {
    it('should close the slider panel if user click outside of slider panel', () => {
      const fixture = TestBed.createComponent(AssemblyTakeoffItemSearchComponent);
      fixture.detectChanges();
      spyOn(fixture.componentInstance.closeAssemblyItemSearch, 'emit');

      const assemblyItemSearchContainer = fixture.debugElement.query(By.css('.assembly-item-search-container'))
        .nativeElement as HTMLDivElement;
      assemblyItemSearchContainer.click();

      expect(fixture.componentInstance.closeAssemblyItemSearch.emit).toHaveBeenCalled();
    });

    it('should not close the slider panel if user click inside of slider panel', () => {
      const fixture = TestBed.createComponent(AssemblyTakeoffItemSearchComponent);
      fixture.detectChanges();
      spyOn(fixture.componentInstance.closeAssemblyItemSearch, 'emit');

      const sliderPanelComponent = fixture.debugElement.query(By.directive(SliderPanelComponent)).nativeElement;
      sliderPanelComponent.click();

      expect(fixture.componentInstance.closeAssemblyItemSearch.emit).not.toHaveBeenCalled();
    });
  });
});
