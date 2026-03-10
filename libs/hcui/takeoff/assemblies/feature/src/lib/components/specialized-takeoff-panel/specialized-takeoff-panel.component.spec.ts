import { Component, EventEmitter, Input, Output, computed } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { MockService } from 'ng-mocks';
import { SpecializedTakeoffPanelComponent } from './specialized-takeoff-panel.component';
import { AssemblyFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { NavigationApi } from '@hcworkspace/shared/application/navigation/api';

@Component({
  selector: 'mep-takeoff-panel',
  template: '',
  standalone: true,
})
class MockTakeoffPanelComponent {
  @Input() title: string;
  @Input() showCloseBtn = true;
  @Input() confirmCancelEnabled = false;
  @Input() panelWidth: string;
  @Input() visible = true;

  @Output() committed = new EventEmitter<void>();
  @Output() visibleChange = new EventEmitter<boolean>();
}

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
        set: {
          imports: [MockTakeoffPanelComponent],
          template: `
            <mep-takeoff-panel
              [title]="'assembliesTakeoffFeature.takeoffPanel.takeoffSpecialized'"
              [showCloseBtn]="false"
              [confirmCancelEnabled]="true"
              [panelWidth]="panelWidth()"
              [(visible)]="visible"
              (committed)="onTakeoffCommitted()"
            ></mep-takeoff-panel>
          `,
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

    const corePanel = fixture.debugElement.query(By.directive(MockTakeoffPanelComponent))
      .componentInstance as MockTakeoffPanelComponent;

    expect(corePanel.title).toBe('assembliesTakeoffFeature.takeoffPanel.takeoffSpecialized');
    expect(corePanel.showCloseBtn).toBe(false);
    expect(corePanel.confirmCancelEnabled).toBe(true);
    expect(corePanel.panelWidth).toBe('calc(100% - 300px)');
    expect(corePanel.visible).toBe(true);
  });

  it('should call takeoffCommitted when core panel emits committed', async () => {
    await createComponent();

    const corePanel = fixture.debugElement.query(By.directive(MockTakeoffPanelComponent))
      .componentInstance as MockTakeoffPanelComponent;
    corePanel.committed.emit();

    expect(assemblyFacade.takeoffCommitted).toHaveBeenCalledTimes(1);
  });
});
