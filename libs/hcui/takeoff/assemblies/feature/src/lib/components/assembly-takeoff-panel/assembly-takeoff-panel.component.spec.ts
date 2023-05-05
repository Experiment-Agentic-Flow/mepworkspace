import { TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { AssemblyTakeoffFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { TakeoffAutoFittingsToggleComponent } from '@hcworkspace/hcui/takeoff/automatic-fittings/feature';
import { TakeoffPanelComponent } from '@hcworkspace/hcui/takeoff/shared/feature';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { Store, StoreModule } from '@ngrx/store';

import { MEPFormTemplateDirective } from 'libs/hcui/takeoff/shared/feature/src/lib/directives/mep-form-template.directive';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { AssemblyTakeoffPanelComponent } from './assembly-takeoff-panel.component';

describe('AssemblyTakeoffPanelComponent', () => {
  const assemblyTakeoffFacade = MockService(AssemblyTakeoffFacade, { takeoffCommitted: () => {} });

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, StoreModule.forRoot({})],
      declarations: [
        AssemblyTakeoffPanelComponent,
        MockComponent(TakeoffPanelComponent),
        MockDirective(MEPFormTemplateDirective),
        MockComponent(TakeoffAutoFittingsToggleComponent),
      ],
      providers: [
        Store,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: AssemblyTakeoffFacade, useFactory: () => assemblyTakeoffFacade },
      ],
    }).compileComponents();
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

  it('onTakeoffCommitted should call assemblyTakeoffFacade.takeoffCommitted', () => {
    const fixture = TestBed.createComponent(AssemblyTakeoffPanelComponent);
    const component = fixture.componentInstance;
    const assemblyFacade = TestBed.inject(AssemblyTakeoffFacade);
    spyOn(assemblyFacade, 'takeoffCommitted');

    component.onTakeoffCommitted();
    expect(assemblyFacade.takeoffCommitted).toHaveBeenCalled();
  });
});
