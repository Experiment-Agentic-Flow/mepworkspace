import { TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { AssemblyTakeoffPanelFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { TakeoffAutoFittingsToggleComponent } from '@hcworkspace/hcui/takeoff/automatic-fittings/feature';
import { TakeoffPanelComponent } from '@hcworkspace/hcui/takeoff/shared/feature';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { Store, StoreModule } from '@ngrx/store';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { AssemblyTakeoffPanelComponent } from './assembly-takeoff-panel.component';
import { TakeoffAssembliesFeatureStateServiceInterface } from '../../application-services/state.service';
import { MEPFormTemplateDirective } from 'libs/hcui/takeoff/shared/feature/src/lib/directives/mep-form-template.directive';

describe('AssemblyTakeoffPanelComponent', () => {
  const assemblyTakeoffPanelFacade = MockService(AssemblyTakeoffPanelFacade, { takeoffCommitted: () => {} });

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, StoreModule.forRoot({})],
      declarations: [
        AssemblyTakeoffPanelComponent,
        MockComponent(TakeoffPanelComponent),
        MockComponent(TakeoffAutoFittingsToggleComponent),
        MockDirective(MEPFormTemplateDirective)
      ],
      providers: [
        Store,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TakeoffAssembliesFeatureStateServiceInterface, useFactory: () => MockService(TakeoffAssembliesFeatureStateServiceInterface) },
      ],
    }).compileComponents();
    TestBed.overrideProvider(AssemblyTakeoffPanelFacade, { useFactory: () => assemblyTakeoffPanelFacade });
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(AssemblyTakeoffPanelComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should set a translated panel title', () => {
    const fixture = TestBed.createComponent(AssemblyTakeoffPanelComponent);
    fixture.detectChanges();

    let panel = fixture.debugElement.query(By.directive(TakeoffPanelComponent)).injector.get(TakeoffPanelComponent);
    expect(panel.title).toEqual('en.assembliesTakeoffFeature.takeoffPanel.takeoffAssembly');
  });

  it('onTakeoffCommitted should call assemblyTakeoffPanelFacade.takeoffCommitted', () => {
    const fixture = TestBed.createComponent(AssemblyTakeoffPanelComponent);
    const component = fixture.componentInstance;
    const assemblyFacade = TestBed.inject(AssemblyTakeoffPanelFacade);
    spyOn(assemblyFacade, 'takeoffCommitted');

    component.onTakeoffCommitted();
    expect(assemblyFacade.takeoffCommitted).toHaveBeenCalled();
  });

  describe('onAddAssemblyItemClicked', () => {
    it('should set isAssemblyItemSearchVisible to true', () => {
      const fixture = TestBed.createComponent(AssemblyTakeoffPanelComponent);
      const component = fixture.componentInstance;
      component.isAssemblyItemSearchVisible = false;

      component.onAddAssemblyItemClicked();

      expect(component.isAssemblyItemSearchVisible).toEqual(true);
    });
  });

  describe('onAssemblyItemSearchClosed', () => {
    it('should set isAssemblyItemSearchVisible to false', () => {
      const fixture = TestBed.createComponent(AssemblyTakeoffPanelComponent);
      const component = fixture.componentInstance;
      component.isAssemblyItemSearchVisible = true;

      component.onAssemblyItemSearchClosed();

      expect(component.isAssemblyItemSearchVisible).toEqual(false);
    });
  });
});
