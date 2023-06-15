import { ChangeDetectionStrategy, Component, ContentChildren, forwardRef, QueryList, TemplateRef } from '@angular/core';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { TakeoffToolbarComponent, ToolbarOptions } from '@hcworkspace/takeoff/estimate/ui';
import { ContentSearchComponent, ContentSearchOptions } from '@hcworkspace/shared/content-search/feature';
import { AssemblyTakeoffItemSearchComponent } from './assembly-takeoff-item-search.component';
import { TakeoffAssembliesFeatureStateServiceInterface } from '../../application-services/state.service';
import { Catalog, ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { of, EMPTY, Subject, throwError } from 'rxjs';
import { using } from 'jasmine-test-cases';
import { By } from '@angular/platform-browser';
import {
  EstimateLineItemService,
  EstimateTakeoffFacade,
  FilterOptions,
  RequestOptions,
} from '@hcworkspace/takeoff/estimate/data-access';
import { EstimateLineItemCreationConfig } from '@hcworkspace/takeoff/estimate/model';
import DataSource from 'devextreme/data/data_source';
import { CustomItemGridComponent } from '@hcworkspace/hcui/takeoff/custom-items/feature';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { SliderPanelComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { Guid } from 'guid-typescript';

@Component({
  selector: 'mep-slider-panel',
  template: ` <ng-container>
    <ng-template
      *ngFor="let contentTemplateRef of contentTemplateRefs.toArray()"
      [ngTemplateOutlet]="contentTemplateRef"
    ></ng-template>
  </ng-container>`,
  providers: [{ provide: SliderPanelComponent, useExisting: forwardRef(() => SliderPanelMockComponent) }],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SliderPanelMockComponent extends MockComponent(SliderPanelComponent) {
  @ContentChildren(TemplateRef) contentTemplateRefs: QueryList<TemplateRef<any>>;
}

describe('AssemblyTakeoffItemSearchComponent', () => {
  beforeEach(waitForAsync(() => {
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
        SliderPanelMockComponent,
        MockComponent(TakeoffToolbarComponent),
        MockComponent(ContentSearchComponent),
        MockComponent(CustomItemGridComponent),
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        {
          provide: TakeoffAssembliesFeatureStateServiceInterface,
          useFactory: () => takeoffAssembliesFeatureStateServiceInterfaceStub,
        },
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

      expect(component.libraryContentSearchOptions.actions.addSearchItem.text).toEqual('en.assembliesTakeoffFeature.assemblyItemSearch.add');
    });

    it('should set the providers for libraryContentSearchOptions', () => {
      const fixture = TestBed.createComponent(AssemblyTakeoffItemSearchComponent);
      const component = fixture.componentInstance;
      
      fixture.detectChanges();

      expect(component.libraryContentSearchOptions.providers).toEqual(<any>[ { provideName: 'library' }]);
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
      spyOn(component.closeAssemblyItemSearch,"emit");

      component.onCloseAssemblyItemSearch();

      expect(component.closeAssemblyItemSearch.emit).toHaveBeenCalled();
    });
  });

  describe('onTakeoffToolbarItemClick', () => {
    it('should emit the current toolbar option and clear the selected custom items', () => {
      const fixture = TestBed.createComponent(AssemblyTakeoffItemSearchComponent);
      const component = fixture.componentInstance;
      component.selectedCustomItems = [<any>{id: "1234"}]

      const emits = [];
      component.activeToolbarItem$.subscribe(option => emits.push(option));

      component.onTakeoffToolbarItemClick(ToolbarOptions.Favorites);

      expect(emits[1]).toEqual(ToolbarOptions.Favorites);
      expect(component.selectedCustomItems.length).toEqual(0);
    });
  });
  describe('clickOnOutsideOfSliderPanel', () => {
    it('should call onCloseAssemblyItemSearch if the mouse event current target is equal to the target', () => {
      const fixture = TestBed.createComponent(AssemblyTakeoffItemSearchComponent);
      const component = fixture.componentInstance;
      spyOn(component,"onCloseAssemblyItemSearch");

      component.clickOnOutsideOfSliderPanel(<any>{currentTarget: 1, target: 1});

      expect(component.onCloseAssemblyItemSearch).toHaveBeenCalled();
    });

    it('should not call onCloseAssemblyItemSearch if the mouse event current target is not equal to the target', () => {
      const fixture = TestBed.createComponent(AssemblyTakeoffItemSearchComponent);
      const component = fixture.componentInstance;
      spyOn(component,"onCloseAssemblyItemSearch");

      component.clickOnOutsideOfSliderPanel(<any>{currentTarget: 1, target: 2});

      expect(component.onCloseAssemblyItemSearch).not.toHaveBeenCalled();
    });
  });

  describe('onLibraryContentSearchReady', () => {
    it('should emit when a item is added to the assembly', () => {
      const fixture = TestBed.createComponent(AssemblyTakeoffItemSearchComponent);
      const component = fixture.componentInstance;
      spyOn(console,"log");


      component.onLibraryContentSearchReady(
        <any>{api: 
          <any>{events: 
            <any>{searchItemsAdded$: of(null)}
          }
        }
      );

      expect(console.log).toHaveBeenCalledWith("Not implemented yet!");
    });
  });

  describe('onFavoritesContentSearchReady', () => {
    it('should emit when a item is added to the assembly', () => {
      const fixture = TestBed.createComponent(AssemblyTakeoffItemSearchComponent);
      const component = fixture.componentInstance;
      spyOn(console,"log");

      component.onFavoritesContentSearchReady(
        <any>{api: 
          <any>{events: 
            <any>{searchItemsAdded$: of(null)}
          }
        }
      );

      expect(console.log).toHaveBeenCalledWith("Not implemented yet!");
    });
  });

  describe('onCustomItemSelectionChanged', () => {
    it('should set the selectedCustomItems', () => {
      const fixture = TestBed.createComponent(AssemblyTakeoffItemSearchComponent);
      const component = fixture.componentInstance;
      component.selectedCustomItems = null;
     
      component.onCustomItemSelectionChanged(<any>["test", "test2"]);

      expect(component.selectedCustomItems).toEqual(<any>["test", "test2"]);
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

  describe('Takeoff Toolbar', () => {
    it('should not show the favorites tab', () => {
      const fixture = TestBed.createComponent(AssemblyTakeoffItemSearchComponent);
      fixture.detectChanges();

      const takeoffToolbarComponent = fixture.debugElement
      .query(By.directive(TakeoffToolbarComponent))
      .injector.get(TakeoffToolbarComponent);

      expect(takeoffToolbarComponent.showFavoritesTakeoff).toBeFalsy();
    });

    it('should not show the audit trail tab', () => {
      const fixture = TestBed.createComponent(AssemblyTakeoffItemSearchComponent);
      fixture.detectChanges();

      const takeoffToolbarComponent = fixture.debugElement
      .query(By.directive(TakeoffToolbarComponent))
      .injector.get(TakeoffToolbarComponent);

      expect(takeoffToolbarComponent.showAuditTrail).toBeFalsy();
    });

    it('should set the library search as default active tab', () => {
      const fixture = TestBed.createComponent(AssemblyTakeoffItemSearchComponent);
      fixture.detectChanges();

      const takeoffToolbarComponent = fixture.debugElement
      .query(By.directive(TakeoffToolbarComponent))
      .injector.get(TakeoffToolbarComponent);

      expect(takeoffToolbarComponent.activeToolbarItem).toEqual(ToolbarOptions.Search);
    });

    it('should set library search as active tab when library search tab clicked', () => {
      const fixture = TestBed.createComponent(AssemblyTakeoffItemSearchComponent);
      fixture.detectChanges();

      const takeoffToolbarComponent = fixture.debugElement
      .query(By.directive(TakeoffToolbarComponent))
      .injector.get(TakeoffToolbarComponent);

      takeoffToolbarComponent.searchClicked.emit(ToolbarOptions.Search);
      fixture.detectChanges();

      expect(takeoffToolbarComponent.activeToolbarItem).toEqual(ToolbarOptions.Search);
    });

    it('should set custom item as active tab when custom item tab clicked', () => {
      const fixture = TestBed.createComponent(AssemblyTakeoffItemSearchComponent);
      fixture.detectChanges();
      const takeoffToolbarComponent = fixture.debugElement
      .query(By.directive(TakeoffToolbarComponent))
      .injector.get(TakeoffToolbarComponent);
      
      takeoffToolbarComponent.addCustomItemClicked.emit(ToolbarOptions.CustomItem);
      fixture.detectChanges();

      expect(takeoffToolbarComponent.activeToolbarItem).toEqual(ToolbarOptions.CustomItem);
    });

    it('should set favorites as active tab when favorites tab clicked', () => {
      const fixture = TestBed.createComponent(AssemblyTakeoffItemSearchComponent);
      fixture.detectChanges();

      const takeoffToolbarComponent = fixture.debugElement
      .query(By.directive(TakeoffToolbarComponent))
      .injector.get(TakeoffToolbarComponent);

      takeoffToolbarComponent.favoritesTakeoffClicked.emit(ToolbarOptions.Favorites);
      fixture.detectChanges();
      expect(takeoffToolbarComponent.activeToolbarItem).toEqual(ToolbarOptions.Favorites);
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
