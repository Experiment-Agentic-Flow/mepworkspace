import { TestBed } from '@angular/core/testing';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { ToolsProvider } from '@hcworkspace/shared/canvas-framework/feature';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { NOTIFICATION_COMMANDS } from './models/notification-commands';
import { NotificationsHandler } from './notifications.handler';

describe('NotificationsHandler', () => {
  let annotationsFacade: AnnotationsFacade;
  let notificationsHandler: NotificationsHandler;

  beforeEach(() => {
    annotationsFacade = MockService(AnnotationsFacade);
    spyOnAllFunctions(annotationsFacade);

    notificationsHandler = TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        {
          provide: AnnotationsFacade,
          useValue: annotationsFacade,
        },
      ],
    }).inject(NotificationsHandler);
  });

  describe('handle', () => {
    describe('addTakeoff', () => {
      it('should set connectedLine tool if takeoffMode is Length', () => {
        notificationsHandler.handle({
          action: NOTIFICATION_COMMANDS.addTakeoff,
          actionParams: {
            takeoffId: 'test-takeoffId',
            takeoffMode: 'Length',
            drawingId: 'test-drawingId',
            systemId: 'test-layerId',
            systemName: 'Test Layer Name',
          },
        });

        const toolsProvider = TestBed.inject(ToolsProvider);
        const expectedTool = toolsProvider.connectedLine;
        expectedTool.tool.takeoffId = 'test-takeoffId';
        expect(annotationsFacade.setActiveCanvasCommand).toHaveBeenCalledWith(expectedTool);
      });

      it('should set pointGroup tool if takeoffMode is Count', () => {
        notificationsHandler.handle({
          action: NOTIFICATION_COMMANDS.addTakeoff,
          actionParams: {
            takeoffId: 'test-takeoffId',
            takeoffMode: 'Count',
            drawingId: 'test-drawingId',
            systemId: 'test-layerId',
            systemName: 'Test Layer Name',
          },
        });

        const toolsProvider = TestBed.inject(ToolsProvider);
        const expectedTool = toolsProvider.pointGroup;
        expectedTool.tool.takeoffId = 'test-takeoffId';
        expect(annotationsFacade.setActiveCanvasCommand).toHaveBeenCalledWith(expectedTool);
      });

      it('should throw if takeoffMode is unknown', () => {
        expect(() => {
          notificationsHandler.handle({
            action: NOTIFICATION_COMMANDS.addTakeoff,
            actionParams: {
              takeoffId: 'test-takeoffId',
              takeoffMode: 'NotAKnownMode',
              drawingId: 'test-drawingId',
              systemId: 'test-layerId',
              systemName: 'Test Layer Name',
            },
          });
        }).toThrow();
        expect(annotationsFacade.setActiveCanvasCommand).not.toHaveBeenCalled();
      });
    });
  });
});
