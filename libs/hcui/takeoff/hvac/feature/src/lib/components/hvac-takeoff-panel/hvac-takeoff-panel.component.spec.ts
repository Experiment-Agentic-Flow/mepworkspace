import { TestBed, waitForAsync } from '@angular/core/testing';
import { FormGroup } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { TakeoffAutoFittingsToggleComponent } from '@hcworkspace/hcui/takeoff/automatic-fittings/feature';
import { TakeoffPanelComponent } from '@hcworkspace/hcui/takeoff/shared/feature';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { Store, StoreModule } from '@ngrx/store';

import { MEPFormTemplateDirective } from 'libs/hcui/takeoff/shared/feature/src/lib/directives/mep-form-template.directive';
import { MockComponent, MockDirective, MockRender, MockService, ngMocks } from 'ng-mocks';
import { of } from 'rxjs';
import { HvacTakeoffDetailComponent } from '../hvac-takeoff-detail/hvac-takeoff-detail.component';
import { HvacTakeoffPanelComponent } from './hvac-takeoff-panel.component';
import { HvacTakeoffFacade } from '@hcworkspace/hcui/takeoff/hvac/data-access';

describe('HvacTakeoffPanelComponent', () => {
  const hvacTakeoffFacade = MockService(HvacTakeoffFacade);

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, StoreModule.forRoot({})],
      declarations: [
        HvacTakeoffPanelComponent,
        MockComponent(TakeoffPanelComponent),
        MockComponent(HvacTakeoffDetailComponent),
        MockDirective(MEPFormTemplateDirective),
        MockComponent(TakeoffAutoFittingsToggleComponent),
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: HvacTakeoffFacade, useFactory: () => hvacTakeoffFacade },
      ],
    }).compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(HvacTakeoffPanelComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should set a translated panel title', () => {
    const fixture = TestBed.createComponent(HvacTakeoffPanelComponent);
    fixture.detectChanges();

    let panel = fixture.debugElement.query(By.directive(TakeoffPanelComponent)).injector.get(TakeoffPanelComponent);
    expect(panel.title).toEqual('en.sharedTakeoffFeature.takeoffPanel.takeoffItem');
  });

  it('should onTakeoffItemCommitted', () => {
    const fixture = TestBed.createComponent(HvacTakeoffPanelComponent);
    const component = fixture.componentInstance;
    spyOn(hvacTakeoffFacade, 'takeoffCommitted');

    fixture.detectChanges();
    component.onTakeoffItemCommitted();

    expect(hvacTakeoffFacade.takeoffCommitted).toHaveBeenCalled();
  });

  describe('Takeoff Details', () => {
    it('should provide the takeoff form to the hvac details', () => {
      const expectedForm = new FormGroup({});

      const fixture = MockRender(HvacTakeoffPanelComponent);
      fixture.detectChanges();

      const mockDirective = ngMocks.findInstance(MEPFormTemplateDirective);
      ngMocks.render(mockDirective, mockDirective, expectedForm);

      let detailsComponent = fixture.debugElement
        .query(By.directive(HvacTakeoffDetailComponent))
        .injector.get(HvacTakeoffDetailComponent);
      expect(detailsComponent.takeoffForm).toBe(expectedForm);
    });
  });

  
});
