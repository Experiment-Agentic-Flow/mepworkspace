import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { of } from 'rxjs';
import { SpecializedTakeoffSearchComponent } from './specialized-takeoff-search.component';
import { HcuiTakeoffCoreFeatureModule, TakeoffSearchComponent } from '@hcworkspace/hcui/takeoff/core/feature';
import { WorkbenchAssembliesApi } from '@hcworkspace/shared/estimating/content-provider/workbench-assemblies/api';
import { AssemblyFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { AssemblyCategory } from '@hcworkspace/data-models/estimate-models';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { MockComponent, MockModule } from 'ng-mocks';
import { SpecializedTakeoffPanelComponent } from '../../components/specialized-takeoff-panel/specialized-takeoff-panel.component';

describe('SpecializedTakeoffSearchComponent', () => {
  var fixture: ComponentFixture<SpecializedTakeoffSearchComponent>;
  var component: SpecializedTakeoffSearchComponent;
  const workbenchAssembliesApi = {
    getSpecializedAssembliesSearchConfig: jest.fn().mockReturnValue(of({} as ContentSearchProviderConfig)),
  };
  const assemblyFacade = {
    assemblySelectedForTakeoff: jest.fn(),
  };

  function createComponent(): void {
    fixture = TestBed.createComponent(SpecializedTakeoffSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }
  function getTakeoffSearchComponent() {
    return fixture.debugElement.query(By.directive(TakeoffSearchComponent)).componentInstance;
  }

  beforeEach(async () => {
    jest.clearAllMocks();

    await TestBed.configureTestingModule({
      imports: [SpecializedTakeoffSearchComponent],
      providers: [
        { provide: WorkbenchAssembliesApi, useValue: workbenchAssembliesApi },
        { provide: AssemblyFacade, useValue: assemblyFacade },
      ],
    })
      .overrideComponent(SpecializedTakeoffSearchComponent, {
        remove: { imports: [HcuiTakeoffCoreFeatureModule, SpecializedTakeoffPanelComponent] },
        add: { imports: [MockModule(HcuiTakeoffCoreFeatureModule), MockComponent(SpecializedTakeoffPanelComponent)] },
      })
      .compileComponents();
  });

  describe('takeoff search', () => {
    it('should be configured with specialized assembly providers on creation', () => {
      const mockConfig: ContentSearchProviderConfig = { a: 1 } as any;
      workbenchAssembliesApi.getSpecializedAssembliesSearchConfig.mockReturnValue(of(mockConfig));

      // Act - initialize the component
      createComponent();

      const searchComponent = getTakeoffSearchComponent();
      expect(searchComponent.providerConfigs).toEqual([mockConfig]);
    });

    it('should only configure the providers once', () => {
      createComponent();

      // Act - trigger change detection again
      fixture.detectChanges();

      expect(workbenchAssembliesApi.getSpecializedAssembliesSearchConfig).toHaveBeenCalledTimes(1);
    });

    it('should notify assembly facade with correct assembly details when assembly selected for takeoff', () => {
      const mockTakeoffItem = {
        providerKey: 'specialized_key',
        item: { id: 'item-99', name: 'Test Assembly' },
        filterKey: 'filter-1',
      };
      createComponent();
      const searchComponent = getTakeoffSearchComponent();

      // Act - simulate takeoff clicked in the child search component
      searchComponent.takeoffClicked.emit(mockTakeoffItem);

      expect(assemblyFacade.assemblySelectedForTakeoff).toHaveBeenCalledWith(
        mockTakeoffItem.providerKey,
        mockTakeoffItem.item.id,
        mockTakeoffItem.item.name,
        AssemblyCategory.SpecializedBase,
        mockTakeoffItem.filterKey
      );
    });
  });

  describe('takeoff panel visibility', () => {
    it('should not show the takeoff panel initially', () => {
      createComponent();

      const panel = fixture.debugElement.query(By.directive(SpecializedTakeoffPanelComponent));
      expect(panel).toBeNull();
    });

    it('should show the takeoff panel when a takeoff is clicked', () => {
      createComponent();
      const searchComponent = getTakeoffSearchComponent();

      searchComponent.takeoffClicked.emit({
        providerKey: 'key',
        item: { id: '1', name: 'Assembly' },
        filterKey: 'f-1',
      });
      fixture.detectChanges();

      const panel = fixture.debugElement.query(By.directive(SpecializedTakeoffPanelComponent));
      expect(panel).not.toBeNull();
    });
  });

  describe('overlay-parent host class', () => {
    it('should not apply the class when panelCoversParent is false', () => {
      createComponent();
      const searchComponent = getTakeoffSearchComponent();
      searchComponent.takeoffClicked.emit({ providerKey: 'key', item: { id: '1', name: 'Assembly' } });
      fixture.detectChanges();

      expect(fixture.debugElement.classes['overlay-parent']).toBeFalsy();
    });

    it('should not apply the class when panelCoversParent is false and takeoff panel is visible', () => {
      createComponent();
      fixture.componentRef.setInput('panelCoversParent', false);
      const searchComponent = getTakeoffSearchComponent();
      searchComponent.takeoffClicked.emit({ providerKey: 'key', item: { id: '1', name: 'Assembly' } });
      fixture.detectChanges();

      expect(fixture.debugElement.classes['overlay-parent']).toBeFalsy();
    });

    it('should not apply the class when panelCoversParent is true but takeoff panel is not visible', () => {
      createComponent();
      fixture.componentRef.setInput('panelCoversParent', true);
      fixture.detectChanges();

      expect(fixture.debugElement.classes['overlay-parent']).toBeFalsy();
    });

    it('should apply the class when panelCoversParent is true and takeoff panel is visible', () => {
      createComponent();
      fixture.componentRef.setInput('panelCoversParent', true);
      const searchComponent = getTakeoffSearchComponent();
      searchComponent.takeoffClicked.emit({ providerKey: 'key', item: { id: '1', name: 'Assembly' } });
      fixture.detectChanges();

      expect(fixture.debugElement.classes['overlay-parent']).toBeTruthy();
    });
  });
});
