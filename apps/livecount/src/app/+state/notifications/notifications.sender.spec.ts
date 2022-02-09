import { TestBed } from '@angular/core/testing';
import { DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';
import { MockService } from 'ng-mocks';
import { NEVER, Subject } from 'rxjs';
import { NotificationsSender } from './notifications.sender';

describe('NotificationsSender', () => {
  let drawingsFacade: DrawingsFacade;
  let notificationsSender: NotificationsSender;

  beforeEach(() => {
    drawingsFacade = MockService(DrawingsFacade);
    drawingsFacade.selectedId$ = NEVER;
    spyOnAllFunctions(drawingsFacade);

    notificationsSender = TestBed.configureTestingModule({
      providers: [
        {
          provide: DrawingsFacade,
          useValue: drawingsFacade,
        },
      ],
    }).inject(NotificationsSender);
  });

  describe('initialize', () => {
    let sendMessage: jasmine.Spy;
    beforeEach(() => {
      sendMessage = jasmine.createSpy('sendMessage');
    });

    it('should send "setDrawingActive" if selected drawing id changes', () => {
      const selectedIdSubject = new Subject<string>();
      drawingsFacade.selectedId$ = selectedIdSubject;

      notificationsSender.initialize(sendMessage);
      expect(sendMessage).not.toHaveBeenCalled();

      selectedIdSubject.next('drawing-id1');
      expect(sendMessage).toHaveBeenCalledWith({
        action: 'setDrawingActive',
        actionParams: { drawingId: 'drawing-id1' },
      });

      sendMessage.calls.reset();
      selectedIdSubject.next('drawing-id2');
      expect(sendMessage).toHaveBeenCalledWith({
        action: 'setDrawingActive',
        actionParams: { drawingId: 'drawing-id2' },
      });

      notificationsSender.ngOnDestroy();
      sendMessage.calls.reset();
      selectedIdSubject.next('drawing-id3');
      expect(sendMessage).not.toHaveBeenCalled();
    });
  });
});
