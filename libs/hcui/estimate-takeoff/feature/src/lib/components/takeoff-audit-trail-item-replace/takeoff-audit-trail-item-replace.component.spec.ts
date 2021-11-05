import { ChangeDetectionStrategy, Component, ContentChildren, forwardRef, QueryList, TemplateRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MockComponent, MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { By } from '@angular/platform-browser';
import { EstimateLineItemService } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TakeoffAuditTrailItemReplaceComponent } from './takeoff-audit-trail-item-replace.component';
import { SliderPanelComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { StateService } from '../../application-services/state.service';
import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { Drawing } from '@hcworkspace/shared/drawings/data-access';
import { TakeoffToolbarComponent, ToolbarOptions } from '@hcworkspace/hcui/estimate-takeoff/ui';
import { CustomItemGridComponent } from '../custom-item-grid/custom-item-grid.component';
import { ContentSearchComponent } from '@hcworkspace/shared/content-search/feature';
import DataSource from 'devextreme/data/data_source';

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

describe('TakeoffAuditTrailItemReplaceComponent', () => {
  let component: TakeoffAuditTrailItemReplaceComponent;
  let fixture: ComponentFixture<TakeoffAuditTrailItemReplaceComponent>;

  beforeEach(async () => {
    const stateServiceStub = MockService(StateService, {
      favoritesContentProviders$: of([
        <ContentProvider>{ providerKey: 'favorites', contentSearchConfig: { providerKey: 'favorites' } },
      ]),
      contentProviders$: of([
        <ContentProvider>{ providerKey: 'building-data', contentSearchConfig: { providerKey: 'favorites' } },
        <ContentProvider>{ providerKey: 'item-library', contentSearchConfig: { providerKey: 'item-library' } },
        <ContentProvider>{ providerKey: 'assemblies', contentSearchConfig: { providerKey: 'assemblies' } },
      ]),
      selectedEstimateId$: of(),
      accessToken$: of(),
      selectedDrawing$: of(<Drawing>{}),
    });
    const estimateLineItemServiceStub: EstimateLineItemService = <any>{
      getDataSourceConfiguration() {},
      addAssemblyItem() {},
    };
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [TakeoffAuditTrailItemReplaceComponent, SliderPanelMockComponent,
        MockComponent(TakeoffToolbarComponent),
        MockComponent(ContentSearchComponent),
        MockComponent(CustomItemGridComponent),],
        providers: [
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
          { provide: StateService, useFactory: () => stateServiceStub },
          { provide: EstimateLineItemService, useFactory: () => estimateLineItemServiceStub },
        ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffAuditTrailItemReplaceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Slider Panel', () => {
    let sliderPanelComponent: SliderPanelComponent;

    beforeEach(() => {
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

      spyOn(component.closeAuditTrailItemReplace, 'emit');

      sliderPanelComponent.close.emit();

      expect(component.closeAuditTrailItemReplace.emit).toHaveBeenCalled();
    });
  });

  describe('clickOnOutsideOfSliderPanel', () => {
    it('should close the slider panel if user click outside of slider panel', () => {

      spyOn(component.closeAuditTrailItemReplace, 'emit');

      const assemblyItemSearchContainer = fixture.debugElement.query(By.css('.audittrail-item-replace-container'))
        .nativeElement as HTMLDivElement;
      assemblyItemSearchContainer.click();

      expect(component.closeAuditTrailItemReplace.emit).toHaveBeenCalled();
    });

    it('should not close the slider panel if user click inside of slider panel', () => {
      spyOn(component.closeAuditTrailItemReplace, 'emit');

      const sliderPanelComponent = fixture.debugElement.query(By.directive(SliderPanelComponent)).nativeElement;
      sliderPanelComponent.click();

      expect(component.closeAuditTrailItemReplace.emit).not.toHaveBeenCalled();
    });
  });

  describe('Takeoff Toolbar', () => {
    let takeoffToolbarComponent: TakeoffToolbarComponent;
    let fixture: ComponentFixture<TakeoffAuditTrailItemReplaceComponent>;

    beforeEach(() => {
      fixture = TestBed.createComponent(TakeoffAuditTrailItemReplaceComponent);
      fixture.detectChanges();
      takeoffToolbarComponent = fixture.debugElement
        .query(By.directive(TakeoffToolbarComponent))
        .injector.get(TakeoffToolbarComponent);
    });

    it('should show the favorites tab', () => {
      expect(takeoffToolbarComponent.showFavoritesTakeoff).toEqual(true);
    });

    it('should not show the audit trail tab', () => {
      expect(takeoffToolbarComponent.showAuditTrail).toEqual(false);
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

  it('should set selectedCustomItems with event data', () => {
    const fixture = TestBed.createComponent(TakeoffAuditTrailItemReplaceComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    const selectedCustomItems: any = [{ id: 1 }, { id: 2 }];
    component.onCustomItemSelectionChanged(selectedCustomItems);

    expect(component.selectedCustomItems).toEqual(selectedCustomItems);
  });

  it('should reset selectedCustomItems while onTakeoffToolbarItemClick called', () => {
    const fixture = TestBed.createComponent(TakeoffAuditTrailItemReplaceComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const toolbarItem: any = { id: 1 };
    component.onTakeoffToolbarItemClick(toolbarItem);

    expect(component.selectedCustomItems).toEqual([]);
  });

  it('constructor should set itemsDataSource', () => {
    const dataSource: DataSource = <any>{};
    const stateService = TestBed.inject(StateService);
    stateService.selectedEstimateId$ = of('id');
    stateService.accessToken$ = of('token');
    const estimateLineItemService = TestBed.inject(EstimateLineItemService);
    spyOn(estimateLineItemService, 'getDataSourceConfiguration').and.returnValue(dataSource)
    const fixture = TestBed.createComponent(TakeoffAuditTrailItemReplaceComponent);
    const component = fixture.componentInstance;
    component.isAlive = true;
    fixture.detectChanges();

    expect(component.itemsDataSource).toEqual(dataSource);
  });
});
