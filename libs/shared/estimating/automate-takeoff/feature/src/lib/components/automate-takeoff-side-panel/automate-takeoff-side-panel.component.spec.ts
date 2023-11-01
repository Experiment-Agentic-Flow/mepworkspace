import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QuickcountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { SliderPanelTestDoubleComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { NEVER } from 'rxjs/internal/observable/never';
import { StateService } from '../../application-services/state.service';
import { AutomateTakeoffSidePanelComponent } from './automate-takeoff-side-panel.component';

describe('AutomateTakeoffSidePanelComponent', () => {
  let component: AutomateTakeoffSidePanelComponent;
  let fixture: ComponentFixture<AutomateTakeoffSidePanelComponent>;

  let quickcountFacade: QuickcountFacade;
  let stateService: StateService;

  beforeEach(async () => {
    quickcountFacade = MockService(QuickcountFacade);
    spyOnAllFunctions(quickcountFacade);
    quickcountFacade.activeDrawingProcessId$ = NEVER;
    quickcountFacade.results$ = NEVER;

    stateService = MockService(StateService);
    spyOnAllFunctions(stateService);
    stateService.activeDrawing$ = NEVER;

    await TestBed.configureTestingModule({
      declarations: [AutomateTakeoffSidePanelComponent, SliderPanelTestDoubleComponent],
      imports: [TranslocoTestingModule],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        {
          provide: QuickcountFacade,
          useValue: quickcountFacade,
        },
        {
          provide: StateService,
          useValue: stateService,
        },
      ],
    }).compileComponents();
  });

  describe('onPanelClosed', () => {
    it('should emit automateTakeoffPanelCancelled', () => {
      fixture = TestBed.createComponent(AutomateTakeoffSidePanelComponent);
      component = fixture.componentInstance;
      const automateTakeoffPanelCancelledSpy = spyOn(component.automateTakeoffPanelCancelled, 'emit');

      component.onPanelClosed();

      expect(automateTakeoffPanelCancelledSpy).toHaveBeenCalled();
    });
  });
});
