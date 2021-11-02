import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AutocountFacade } from '@hcworkspace/shared/autocount/data-access';
import { SliderPanelTestDoubleComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { NEVER } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { AutoCountSidePanelComponent } from './autocount-side-panel.component';

describe('AutocountSidePanelComponent', () => {
  let component: AutoCountSidePanelComponent;
  let fixture: ComponentFixture<AutoCountSidePanelComponent>;

  let autocountFacade: AutocountFacade;
  let stateService: StateService;
  beforeEach(async () => {
    autocountFacade = MockService(AutocountFacade);
    autocountFacade.activeDrawingSearches$ = NEVER;
    stateService = MockService(StateService);
    stateService.activeDrawing$ = NEVER;

    await TestBed.configureTestingModule({
      declarations: [AutoCountSidePanelComponent, SliderPanelTestDoubleComponent],
      imports: [TranslocoTestingModule],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        {
          provide: AutocountFacade,
          useValue: autocountFacade,
        },
        {
          provide: StateService,
          useValue: stateService,
        },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AutoCountSidePanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onPanelClosed', () => {
    it('should emit autoCountPanelCancelled', () => {
      const autoCountPanelCancelledSpy = spyOn(component.autoCountPanelCancelled, 'emit');
      component.onPanelClosed();
      fixture.detectChanges();
      expect(autoCountPanelCancelledSpy).toHaveBeenCalled();
    });
  });

  describe('onLaunchNewSerach', () => {
    it('should emit autoCountLaunchSearch', () => {
      const autoCountLaunchSearchSpy = spyOn(component.autoCountLaunchSearch, 'emit');
      component.onLaunchNewSerach();
      fixture.detectChanges();
      expect(autoCountLaunchSearchSpy).toHaveBeenCalled();
    });
  });
});
