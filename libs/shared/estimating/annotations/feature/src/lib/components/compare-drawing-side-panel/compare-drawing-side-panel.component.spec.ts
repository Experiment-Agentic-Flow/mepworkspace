import { TestBed } from '@angular/core/testing';
import { MepInfographicComponent } from '@hcworkspace/shared/user-interface/mep-infographic';
import { SliderPanelComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent } from 'ng-mocks';
import { DrawingCompareSidePanelComponent } from './compare-drawing-side-panel.component';

describe('DrawingCompareSidePanelComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [
        DrawingCompareSidePanelComponent,
        MockComponent(MepInfographicComponent),
        MockComponent(SliderPanelComponent)
      ],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should emit drawingComparePanelCancelled when panel is closed', () => {
    const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    spyOn(component.drawingComparePanelCancelled, 'emit');
    component.onPanelClosed();

    expect(component.drawingComparePanelCancelled.emit).toHaveBeenCalled();
  });

  it('should emit compareDrawingClicked when compare drawings is clicked', () => {
    const fixture = TestBed.createComponent(DrawingCompareSidePanelComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    spyOn(component.compareDrawingClicked, 'emit');
    component.onCompareDrawingsButtonClicked();

    expect(component.compareDrawingClicked.emit).toHaveBeenCalled();
  });
});
