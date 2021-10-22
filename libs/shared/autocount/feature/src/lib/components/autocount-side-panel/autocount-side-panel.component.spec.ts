import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AutocountSidePanelComponent } from './autocount-side-panel.component';
import { SliderPanelTestDoubleComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';

describe('AutocountSidePanelComponent', () => {
  let component: AutocountSidePanelComponent;
  let fixture: ComponentFixture<AutocountSidePanelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AutocountSidePanelComponent, SliderPanelTestDoubleComponent],
      imports: [TranslocoTestingModule],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AutocountSidePanelComponent);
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
