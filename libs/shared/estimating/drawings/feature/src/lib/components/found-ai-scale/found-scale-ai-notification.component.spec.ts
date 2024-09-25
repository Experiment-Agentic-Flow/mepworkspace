import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FoundScaleAiNotificationComponent } from './found-scale-ai-notification.component';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { MockService } from 'ng-mocks';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { SessionStorageService } from '@hcworkspace/shared/utilities/web-storage';

fdescribe('FoundScaleAiNotificationComponent', () => {
  let component: FoundScaleAiNotificationComponent;
  let fixture: ComponentFixture<FoundScaleAiNotificationComponent>;
  let drawingFacade: DrawingsFacade;
  let sessionStorage: SessionStorageService;

  beforeEach(async () => {
    drawingFacade = MockService(DrawingsFacade);
    spyOnAllFunctions(drawingFacade);

    sessionStorage = MockService(SessionStorageService);

    await TestBed.configureTestingModule({
      declarations: [FoundScaleAiNotificationComponent],
      providers: [
        { provide: DrawingsFacade, useValue: drawingFacade },
        { provide: SessionStorageService, useValue: sessionStorage },
      ],
    }).compileComponents();

    fixture = undefined;
    component = undefined;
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

  it('should call drawingFacade.setScaleDetectionVerified and set skip to false when onCancelClicked is called and checkbox is not checked', () => {
    const drawingId = 'drawing-id';
    const drawing = { id: drawingId } as Drawing;
    createComponent({ activeDrawing: drawing });
    spyOn(sessionStorage, 'set');

    component.onCancelClicked();

    expect(sessionStorage.set).toHaveBeenCalledWith('skipCreateFoundAIScalePopup', false);
    expect(drawingFacade.setScaleDetectionVerified).toHaveBeenCalledWith(drawingId, true);
  });

  it('should call drawingFacade.setScaleDetectionVerified and set skip to true when onCancelClicked is called and checkbox is checked', () => {
    const drawingId = 'drawing-id';
    const drawing = { id: drawingId } as Drawing;
    createComponent({ activeDrawing: drawing });
    spyOn(sessionStorage, 'set');

    component.onChecked();
    component.onCancelClicked();

    expect(sessionStorage.set).toHaveBeenCalledWith('skipCreateFoundAIScalePopup', true);
    expect(drawingFacade.setScaleDetectionVerified).toHaveBeenCalledWith(drawingId, true);
  });
});
