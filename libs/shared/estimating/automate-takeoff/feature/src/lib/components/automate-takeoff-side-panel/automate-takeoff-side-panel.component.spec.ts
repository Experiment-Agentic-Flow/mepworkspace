import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AutomateTakeoffSidePanelComponent } from './automate-takeoff-side-panel.component';
import { SliderPanelTestDoubleComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';

describe('AutomateTakeoffSidePanelComponent', () => {
  let component: AutomateTakeoffSidePanelComponent;
  let fixture: ComponentFixture<AutomateTakeoffSidePanelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AutomateTakeoffSidePanelComponent, SliderPanelTestDoubleComponent],
      imports: [TranslocoTestingModule],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AutomateTakeoffSidePanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onPanelClosed', () => {
    it('should emit automateTakeoffPanelCancelled', () => {
      const automateTakeoffPanelCancelledSpy = spyOn(component.automateTakeoffPanelCancelled, 'emit');
      component.onPanelClosed();
      fixture.detectChanges();
      expect(automateTakeoffPanelCancelledSpy).toHaveBeenCalled();
    });
  });
});