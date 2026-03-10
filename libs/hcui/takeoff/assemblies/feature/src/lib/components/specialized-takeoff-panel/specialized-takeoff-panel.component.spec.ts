import { ComponentFixture, TestBed } from '@angular/core/testing';
import { computed, signal } from '@angular/core';
import { MockModule, MockService } from 'ng-mocks';
import { provideMockStore } from '@ngrx/store/testing';
import { StoreModule } from '@ngrx/store';
import { SpecializedTakeoffPanelComponent } from './specialized-takeoff-panel.component';
import { AssemblyFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { NavigationApi } from '@hcworkspace/shared/application/navigation/api';
import { HcuiTakeoffCoreFeatureModule } from '@hcworkspace/hcui/takeoff/core/feature';
import { AngularSplitModule } from 'angular-split';
import { TranslocoModule } from '@jsverse/transloco';

describe('SpecializedTakeoffPanelComponent', () => {
  let component: SpecializedTakeoffPanelComponent;
  let fixture: ComponentFixture<SpecializedTakeoffPanelComponent>;
  let assemblyFacade: AssemblyFacade;

  const createComponent = (sidebarWidth = '250px') => {
    const navigationApi = {
      sidebarWidth: computed(() => sidebarWidth),
    } as NavigationApi;

    assemblyFacade = MockService(AssemblyFacade, {
      takeoffCommitted: jest.fn(),
    });

    TestBed.configureTestingModule({
      imports: [SpecializedTakeoffPanelComponent, StoreModule.forRoot({})],
      providers: [
        provideMockStore(),
        { provide: NavigationApi, useValue: navigationApi },
        { provide: AssemblyFacade, useValue: assemblyFacade },
      ],
    })
      .overrideComponent(SpecializedTakeoffPanelComponent, {
        remove: { imports: [HcuiTakeoffCoreFeatureModule, AngularSplitModule, TranslocoModule] },
        add: {
          imports: [
            MockModule(HcuiTakeoffCoreFeatureModule),
            MockModule(AngularSplitModule),
            MockModule(TranslocoModule),
          ],
        },
      })
      .compileComponents();

    fixture = TestBed.createComponent(SpecializedTakeoffPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  };

  describe('with default sidebar width', () => {
    beforeEach(() => {
      createComponent();
    });

    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should initialize with default values', () => {
      expect(component.visible()).toBe(true);
    });

    it('should compute panel width based on sidebar width', () => {
      expect(component.panelWidth()).toBe('calc(100% - 250px)');
    });

    it('should allow updating visible state', () => {
      component.visible.set(false);
      expect(component.visible()).toBe(false);

      component.visible.set(true);
      expect(component.visible()).toBe(true);
    });

    it('should call assemblyFacade.takeoffCommitted when onTakeoffCommitted is called', () => {
      component.onTakeoffCommitted();
      expect(assemblyFacade.takeoffCommitted).toHaveBeenCalledTimes(1);
    });
  });

  describe('with different sidebar width', () => {
    it('should compute panel width correctly with wider sidebar', () => {
      createComponent('300px');
      expect(component.panelWidth()).toBe('calc(100% - 300px)');
    });
  });
});
