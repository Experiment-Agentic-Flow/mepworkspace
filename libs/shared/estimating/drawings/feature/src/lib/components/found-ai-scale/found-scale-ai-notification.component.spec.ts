import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { SessionStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { MockService } from 'ng-mocks';
import { FoundScaleAiNotificationComponent } from './found-scale-ai-notification.component';

describe('FoundScaleAiNotificationComponent', () => {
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
        provideZoneChangeDetection(),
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
    jest.spyOn(sessionStorage, 'set');

    component.onCancelClicked();

    expect(sessionStorage.set).toHaveBeenCalledWith('skipFoundAIScalePopup', false);
    expect(drawingFacade.setScaleDetectionVerified).toHaveBeenCalledWith(drawingId, true);
  });

  it('should call drawingFacade.setScaleDetectionVerified and set skip to true when onCancelClicked is called and checkbox is checked', () => {
    const drawingId = 'drawing-id';
    const drawing = { id: drawingId } as Drawing;
    createComponent({ activeDrawing: drawing });
    jest.spyOn(sessionStorage, 'set');

    component.onChecked();
    component.onCancelClicked();

    expect(sessionStorage.set).toHaveBeenCalledWith('skipFoundAIScalePopup', true);
    expect(drawingFacade.setScaleDetectionVerified).toHaveBeenCalledWith(drawingId, true);
  });
});
