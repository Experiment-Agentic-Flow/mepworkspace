import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FoundScaleAiNotificationComponent } from './found-scale-ai-notification.component';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { MockService } from 'ng-mocks';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';

fdescribe('FoundScaleAiNotificationComponent', () => {
  let component: FoundScaleAiNotificationComponent;
  let fixture: ComponentFixture<FoundScaleAiNotificationComponent>;
  let drawingFacade: DrawingsFacade;

  beforeEach(async () => {
    drawingFacade = MockService(DrawingsFacade);
    spyOnAllFunctions(drawingFacade);
    await TestBed.configureTestingModule({
      declarations: [FoundScaleAiNotificationComponent],
      providers: [
        { provide: DrawingsFacade, useValue: drawingFacade },
      ],
    }).compileComponents();

    fixture = undefined
    component = undefined
  });

  function createComponent(inputs: { activeDrawing?: Drawing } = {}) {
    fixture = TestBed.createComponent(FoundScaleAiNotificationComponent);
    component = fixture.componentInstance;
    if ('activeDrawing' in inputs) {
      fixture.componentRef.setInput('activeDrawing', inputs.activeDrawing);
    }
    fixture.detectChanges();
    return component;
  }

  it('should call drawingFacade.setScaleDetectionVerified when onCancelClicked is called', () => {
    const drawingId = 'drawing-id';
    const drawing = { id: drawingId } as Drawing;
    createComponent({ activeDrawing: drawing });

    component.onCancelClicked();

    expect(drawingFacade.setScaleDetectionVerified).toHaveBeenCalledWith(drawingId, true);
  });
});
