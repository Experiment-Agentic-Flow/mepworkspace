import { TestBed } from '@angular/core/testing';
import { NOTIFICATION_COMMANDS } from './models/notification-commands';
import { NotificationsHandler } from './notifications.handler';

describe('NotificationsHandler', () => {
  let notificationsHandler: NotificationsHandler;

  beforeEach(() => {
    notificationsHandler = TestBed.configureTestingModule({
      providers: [],
    }).inject(NotificationsHandler);
  });

  describe('handle', () => {
    describe('addTakeoff', () => {
      it('TODO implement', () => {
        spyOn(console, 'warn');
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
        expect(console.warn).toHaveBeenCalledWith('addTakeoff handler not implemented', {
          takeoffId: 'test-takeoffId',
          takeoffMode: 'Length',
          drawingId: 'test-drawingId',
          layerId: 'test-layerId',
          layerName: 'Test Layer Name',
        });
      });
    });
  });
});
