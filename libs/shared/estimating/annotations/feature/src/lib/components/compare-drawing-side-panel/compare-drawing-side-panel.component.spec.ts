import { TestBed } from '@angular/core/testing';
import { SliderPanelTestDoubleComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { DrawingCompareSidePanelComponent } from './compare-drawing-side-panel.component';

describe('DrawingCompareSidePanelComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [],
      declarations: [DrawingCompareSidePanelComponent, SliderPanelTestDoubleComponent],
      providers: [],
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
});
