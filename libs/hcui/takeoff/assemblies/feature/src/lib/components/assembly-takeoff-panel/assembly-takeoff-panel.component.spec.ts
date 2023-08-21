import { TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { AssemblyTakeoffPanelFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { TakeoffAutoFittingsToggleComponent } from '@hcworkspace/hcui/takeoff/automatic-fittings/feature';
import { TakeoffPanelComponent, MEPFormTemplateDirective } from '@hcworkspace/hcui/takeoff/core/feature';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { Store, StoreModule } from '@ngrx/store';
import { MockComponent, MockDirective, MockService, ngMocks } from 'ng-mocks';
import { AssemblyTakeoffPanelComponent } from './assembly-takeoff-panel.component';
import { TakeoffAssembliesFeatureStateServiceInterface } from '../../application-services/state.service';
import { FormGroup } from '@angular/forms';
import { WbsExtendedSelectionComponent } from '@hcworkspace/hcui/wbs/feature';

describe('AssemblyTakeoffPanelComponent', () => {
  const assemblyTakeoffPanelFacade = MockService(AssemblyTakeoffPanelFacade, { takeoffCommitted: () => { } });

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, StoreModule.forRoot({})],
      declarations: [
        AssemblyTakeoffPanelComponent,
        MockComponent(TakeoffPanelComponent),
        MockComponent(TakeoffAutoFittingsToggleComponent),
        MockDirective(MEPFormTemplateDirective),
        MockComponent(WbsExtendedSelectionComponent)
      ],
      providers: [
        Store,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        {
          provide: TakeoffAssembliesFeatureStateServiceInterface,
          useFactory: () => MockService(TakeoffAssembliesFeatureStateServiceInterface),
        },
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

  describe('WbsComponent', () => {
    it('should have the takeoffForm set', () => {
      const fixture = TestBed.createComponent(AssemblyTakeoffPanelComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const expectedForm = new FormGroup({});

      const mockDirective = ngMocks
        .findInstances(MEPFormTemplateDirective)
        .find((x) => x.templateName == 'wbsDetails');
      ngMocks.render(mockDirective, mockDirective, expectedForm);

      const wbsComponent = fixture.debugElement
        .query(By.directive(WbsExtendedSelectionComponent))
        .injector.get(WbsExtendedSelectionComponent);

      expect(wbsComponent.form).toBe(expectedForm);
    });
  });
});
