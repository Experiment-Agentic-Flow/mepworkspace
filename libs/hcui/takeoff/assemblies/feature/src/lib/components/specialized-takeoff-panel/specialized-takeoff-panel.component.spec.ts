import { computed } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { HcuiTakeoffCoreFeatureModule, TakeoffPanelComponent } from '@hcworkspace/hcui/takeoff/core/feature';
import { SpecializedTakeoffPanelComponent } from './specialized-takeoff-panel.component';
import { AssemblyFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { NavigationApi } from '@hcworkspace/shared/application/navigation/api';
import { TranslocoModule, TranslocoPipe } from '@jsverse/transloco';
import { AngularSplitModule } from 'angular-split';
import { MockModule, MockPipe, MockService } from 'ng-mocks';

describe('SpecializedTakeoffPanelComponent', () => {
  let component: SpecializedTakeoffPanelComponent;
  let fixture: ComponentFixture<SpecializedTakeoffPanelComponent>;
  let assemblyFacade: AssemblyFacade;

  const createComponent = async (sidebarWidth = '250px') => {
    const navigationApi = {
      sidebarWidth: computed(() => sidebarWidth),
    } as NavigationApi;

    assemblyFacade = MockService(AssemblyFacade, {
      takeoffCommitted: jest.fn(),
    });

    await TestBed.configureTestingModule({
      imports: [SpecializedTakeoffPanelComponent],
      providers: [
        { provide: NavigationApi, useValue: navigationApi },
        { provide: AssemblyFacade, useValue: assemblyFacade },
      ],
    })
      .overrideComponent(SpecializedTakeoffPanelComponent, {
        remove: {
          imports: [HcuiTakeoffCoreFeatureModule, AngularSplitModule, TranslocoModule],
        },
        add: {
          imports: [
            MockModule(HcuiTakeoffCoreFeatureModule),
            MockModule(AngularSplitModule),
            MockPipe(TranslocoPipe, (value: string) => value),
          ],
        },
      })
      .compileComponents();

    fixture = TestBed.createComponent(SpecializedTakeoffPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  };

  it('should create', async () => {
    await createComponent();

    expect(component).toBeTruthy();
  });

  it('should bind core panel inputs from template config', async () => {
    await createComponent('300px');

    const corePanel = fixture.debugElement.query(By.directive(TakeoffPanelComponent))
      .componentInstance as TakeoffPanelComponent;

    expect(corePanel.title).toBe('assembliesTakeoffFeature.takeoffPanel.takeoffSpecialized');
    expect(corePanel.showCloseBtn).toBe(false);
    expect(corePanel.confirmCancelEnabled).toBe(true);
    expect(corePanel.panelWidth).toBe('calc(100% - 300px)');
    expect(corePanel.visible).toBe(true);
  });

  it('should call takeoffCommitted when core panel emits committed', async () => {
    await createComponent();

    const corePanel = fixture.debugElement.query(By.directive(TakeoffPanelComponent))
      .componentInstance as TakeoffPanelComponent;
    corePanel.committed.emit();

    expect(assemblyFacade.takeoffCommitted).toHaveBeenCalledTimes(1);
  });
});
