import { ChangeDetectionStrategy, Component, ContentChildren, forwardRef, QueryList, TemplateRef } from '@angular/core';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { TakeoffToolbarComponent, ToolbarOptions } from '@hcworkspace/hcui/estimate-takeoff/ui';
import { SliderPanelComponent } from '@hcworkspace/hcui/shared/ui';
import { ContentSearchComponent } from '@hcworkspace/shared/content-search/feature';
import { TakeoffAssemblyItemSearchComponent } from './takeoff-assembly-item-search.component';
import { StateService } from '../../application-services/state.service';
import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { of, EMPTY } from 'rxjs';
import { By } from '@angular/platform-browser';
import { EstimateLineItemService, FilterOptions, RequestOptions } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import DataSource from 'devextreme/data/data_source';
import { CustomItemGridComponent } from '../custom-item-grid/custom-item-grid.component';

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

describe('TakeoffAssemblyItemSearchComponent', () => {
  beforeEach(
    waitForAsync(() => {
      const stateServiceStub = MockService(StateService, {
        assemblyAddItemFavoritesContentProviders$: of([
          <ContentProvider>{ providerKey: 'favorites', contentSearchConfig: { providerKey: 'favorites' } },
        ]),
        contentProviders$: of([
          <ContentProvider>{ providerKey: 'building-data', contentSearchConfig: { providerKey: 'favorites' } },
          <ContentProvider>{ providerKey: 'item-library', contentSearchConfig: { providerKey: 'item-library' } },
          <ContentProvider>{ providerKey: 'assemblies', contentSearchConfig: { providerKey: 'assemblies' } },
        ]),
        selectedEstimateId$: EMPTY,
        accessToken$: EMPTY,
      });

      const estimateLineItemServiceStub: EstimateLineItemService = <any>{
        getDataSourceConfiguration() {},
      };
      TestBed.configureTestingModule({
        imports: [TranslocoTestingModule],
        declarations: [
          TakeoffAssemblyItemSearchComponent,
          SliderPanelMockComponent,
          MockComponent(TakeoffToolbarComponent),
          MockComponent(ContentSearchComponent),
          MockComponent(CustomItemGridComponent),
        ],
        providers: [
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
          { provide: StateService, useFactory: () => stateServiceStub },
          { provide: EstimateLineItemService, useFactory: () => estimateLineItemServiceStub },
        ],
      }).compileComponents();
    })
  );

  it('should create', () => {
    const fixture = TestBed.createComponent(TakeoffAssemblyItemSearchComponent);
    fixture.detectChanges();

    expect(fixture.componentInstance).toBeTruthy();
  });

  it('ngOnDestroy: should set isAlive to false ', () => {
    const fixture = TestBed.createComponent(TakeoffAssemblyItemSearchComponent);
    const component = fixture.componentInstance;
    component.isAlive = true;
    component.ngOnDestroy();

    expect(component.isAlive).toEqual(false);
  });

  describe('Slider Panel', () => {
    let sliderPanelComponent: SliderPanelComponent;
    let fixture: ComponentFixture<TakeoffAssemblyItemSearchComponent>;

    beforeEach(() => {
      fixture = TestBed.createComponent(TakeoffAssemblyItemSearchComponent);
      fixture.detectChanges();
      sliderPanelComponent = fixture.debugElement
        .query(By.directive(SliderPanelComponent))
        .injector.get(SliderPanelComponent);
    });

    it('should open slider panel from bottom', () => {
      expect(sliderPanelComponent.slideDirection).toEqual('bottom');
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
    let takeoffToolbarComponent: TakeoffToolbarComponent;
    let fixture: ComponentFixture<TakeoffAssemblyItemSearchComponent>;

    beforeEach(() => {
      fixture = TestBed.createComponent(TakeoffAssemblyItemSearchComponent);
      fixture.detectChanges();
      takeoffToolbarComponent = fixture.debugElement
        .query(By.directive(TakeoffToolbarComponent))
        .injector.get(TakeoffToolbarComponent);
    });

    it('should show the favorites tab', () => {
      expect(takeoffToolbarComponent.showFavoritesTakeoff).toBeTruthy();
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

  describe('Content Search', () => {
    it('should show library search provider on default', () => {
      const fixture = TestBed.createComponent(TakeoffAssemblyItemSearchComponent);
      fixture.detectChanges();

      const contentSearch = fixture.debugElement.query(By.directive(ContentSearchComponent));
      expect((contentSearch.nativeElement as HTMLElement).getAttribute('data-test')).toEqual(
        'assembly-item-search-library'
      );
      expect(contentSearch.injector.get(ContentSearchComponent).options.providers[1].providerKey).toEqual(
        'item-library'
      );
    });

    it('should show library search provider when library search tab clicked', () => {
      const fixture = TestBed.createComponent(TakeoffAssemblyItemSearchComponent);
      fixture.detectChanges();

      const takeoffToolbar = fixture.debugElement
        .query(By.directive(TakeoffToolbarComponent))
        .injector.get(TakeoffToolbarComponent);
      takeoffToolbar.searchClicked.emit(ToolbarOptions.Search);
      fixture.detectChanges();

      const contentSearch = fixture.debugElement.query(By.directive(ContentSearchComponent));
      expect((contentSearch.nativeElement as HTMLElement).getAttribute('data-test')).toEqual(
        'assembly-item-search-library'
      );
    });

    it('should not show assemblies in library search tab', () => {
      const fixture = TestBed.createComponent(TakeoffAssemblyItemSearchComponent);
      fixture.detectChanges();

      const takeoffToolbar = fixture.debugElement
        .query(By.directive(TakeoffToolbarComponent))
        .injector.get(TakeoffToolbarComponent);
      takeoffToolbar.searchClicked.emit(ToolbarOptions.Search);
      fixture.detectChanges();

      const contentSearch = fixture.debugElement
        .query(By.directive(ContentSearchComponent))
        .injector.get(ContentSearchComponent);
      expect(contentSearch.options.providers.map((provider) => provider.providerKey)).not.toContain('assemblies');
    });

    it('should show custom item list when custom items tab clicked', () => {
      const fixture = TestBed.createComponent(TakeoffAssemblyItemSearchComponent);
      fixture.detectChanges();

      const takeoffToolbar = fixture.debugElement
        .query(By.directive(TakeoffToolbarComponent))
        .injector.get(TakeoffToolbarComponent);
      takeoffToolbar.addCustomItemClicked.emit(ToolbarOptions.CustomItem);
      fixture.detectChanges();

      const customItemComponent = fixture.debugElement.query(By.directive(CustomItemGridComponent));
      expect(customItemComponent).not.toBeNull();
    });

    it('should not load custom item list component when any of other tab clicked', () => {
      const fixture = TestBed.createComponent(TakeoffAssemblyItemSearchComponent);
      fixture.detectChanges();

      const takeoffToolbar = fixture.debugElement
        .query(By.directive(TakeoffToolbarComponent))
        .injector.get(TakeoffToolbarComponent);
      takeoffToolbar.searchClicked.emit(ToolbarOptions.Search);
      fixture.detectChanges();

      const customItemComponent = fixture.debugElement.query(By.directive(CustomItemGridComponent));
      expect(customItemComponent).toBeNull();
    });

    it('should show the custom item component with inputs add-assembly-custom-item-grid for gridstorekey, true for isGridEditingDisabled and false for isToolbarVisible when custom item tab clicked', () => {
      const fixture = TestBed.createComponent(TakeoffAssemblyItemSearchComponent);
      fixture.detectChanges();
      const takeoffToolbar = fixture.debugElement
        .query(By.directive(TakeoffToolbarComponent))
        .injector.get(TakeoffToolbarComponent);
      takeoffToolbar.addCustomItemClicked.emit(ToolbarOptions.CustomItem);
      fixture.detectChanges();

      const customItemComponent = fixture.debugElement.query(By.directive(CustomItemGridComponent));

      expect((customItemComponent.nativeElement as HTMLElement).getAttribute('gridstorekey')).toEqual(
        'add-assembly-custom-item-grid'
      );

      expect(
        (customItemComponent.nativeElement as HTMLElement).getAttribute('ng-reflect-is-grid-editing-disabled')
      ).toEqual('true');

      expect((customItemComponent.nativeElement as HTMLElement).getAttribute('ng-reflect-is-toolbar-visible')).toEqual(
        'false'
      );
    });
  });

  describe('clickOnOutsideOfSliderPanel', () => {
    it('should close the slider panel if user click outside of slider panel', () => {
      const fixture = TestBed.createComponent(TakeoffAssemblyItemSearchComponent);
      fixture.detectChanges();
      spyOn(fixture.componentInstance.closeAssemblyItemSearch, 'emit');

      const assemblyItemSearchContainer = fixture.debugElement.query(By.css('.assembly-item-search-container'))
        .nativeElement as HTMLDivElement;
      assemblyItemSearchContainer.click();

      expect(fixture.componentInstance.closeAssemblyItemSearch.emit).toHaveBeenCalled();
    });

    it('should not close the slider panel if user click inside of slider panel', () => {
      const fixture = TestBed.createComponent(TakeoffAssemblyItemSearchComponent);
      fixture.detectChanges();
      spyOn(fixture.componentInstance.closeAssemblyItemSearch, 'emit');

      const sliderPanelComponent = fixture.debugElement.query(By.directive(SliderPanelComponent)).nativeElement;
      sliderPanelComponent.click();

      expect(fixture.componentInstance.closeAssemblyItemSearch.emit).not.toHaveBeenCalled();
    });
  });

  describe('Custom Items', () => {
    it('getDataSourceConfiguration() should be called with catalog="Custom"', () => {
      const stateService: StateService = TestBed.inject(StateService);
      const estimateId = '88877434532432';
      const accessToken = '979659659-23131-2313';
      stateService.selectedEstimateId$ = of(estimateId);
      stateService.accessToken$ = of(accessToken);

      const estimateLineItemService: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
      const dataSource = <DataSource>{
        store() {},
        reload() {},
      };
      const getDataSourceConfigurationSpy = spyOn(
        estimateLineItemService,
        'getDataSourceConfiguration'
      ).and.returnValue(dataSource);

      const fixture = TestBed.createComponent(TakeoffAssemblyItemSearchComponent);
      const component = fixture.componentInstance;
      component.itemsDataSource = dataSource;
      fixture.detectChanges();

      const expectedRequestOptions = <RequestOptions>{
        authorizationToken: accessToken,
        filterOptions: <FilterOptions>{
          estimateId: estimateId,
          catalog: 'Custom',
        },
      };

      expect(getDataSourceConfigurationSpy).toHaveBeenCalledWith(dataSource, expectedRequestOptions);
    });

    it('should set selectedCustomItems with event data', () => {
      const fixture = TestBed.createComponent(TakeoffAssemblyItemSearchComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const selectedCustomItems: any = [{ id: 1 }, { id: 2 }];
      component.onCustomItemSelectionChanged(selectedCustomItems);

      expect(component.selectedCustomItems).toEqual(selectedCustomItems);
    });

    it('should reset selectedCustomItems while onTakeoffToolbarItemClick called', () => {
      const fixture = TestBed.createComponent(TakeoffAssemblyItemSearchComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const toolbarItem: any = { id: 1 };
      component.onTakeoffToolbarItemClick(toolbarItem);

      expect(component.selectedCustomItems).toEqual([]);
    });

    it('should NOT disable add button while custom items selected', () => {
      const fixture = TestBed.createComponent(TakeoffAssemblyItemSearchComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const takeoffToolbar = fixture.debugElement
        .query(By.directive(TakeoffToolbarComponent))
        .injector.get(TakeoffToolbarComponent);
      takeoffToolbar.addCustomItemClicked.emit(ToolbarOptions.CustomItem);
      const selectedCustomItems: any = [{ id: 1 }, { id: 2 }];
      component.onCustomItemSelectionChanged(selectedCustomItems);
      fixture.detectChanges();

      const addButton = fixture.debugElement.query(By.css('.action-item')).nativeElement;

      expect(addButton.disabled).toBeFalsy();
    });

    it('should disable add button while custom items NOT selected', () => {
      const fixture = TestBed.createComponent(TakeoffAssemblyItemSearchComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const takeoffToolbar = fixture.debugElement
        .query(By.directive(TakeoffToolbarComponent))
        .injector.get(TakeoffToolbarComponent);
      takeoffToolbar.addCustomItemClicked.emit(ToolbarOptions.CustomItem);
      const selectedCustomItems: any = [];
      component.onCustomItemSelectionChanged(selectedCustomItems);
      fixture.detectChanges();

      const addButton = fixture.debugElement.query(By.css('.action-item')).nativeElement;

      expect(addButton.disabled).toBeTruthy();
    });
  });
});
