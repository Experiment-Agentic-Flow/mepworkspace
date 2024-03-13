import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { HubConnection } from '@microsoft/signalr';
import { MockService } from 'ng-mocks';
import { ContentProcurementSignalrService } from './content-procurement-signalr.service';
import { ContentProcurementSignalrReceiverService } from './content-procurement-signalr-receiver.service';

describe('ContentProcurementSignalRReceiverService', () => {
  beforeEach(() => {
    const contentProcurementSignalrServiceStub = MockService(ContentProcurementSignalrService, {
      createHubConnection: (groupId: string) =>
        <HubConnection>{
          start: () => {
            return new Promise((resolve) => {
              resolve();
            });
          },
          stop: () => {},
          off: (methodName: string) => {},
          on: (methodName: string, newMethod: (...args: any[]) => void) => {},
        },

    });

    TestBed.configureTestingModule({
      providers: [
        ContentProcurementSignalrReceiverService,
        {
          provide: ContentProcurementSignalrService,
          useFactory: () => contentProcurementSignalrServiceStub,
        },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(ContentProcurementSignalrReceiverService);
    expect(subject).toBeTruthy();
  });

  describe('Create hub Connection', () => {
    let hubConnectionOnSpy: jasmine.Spy<(methodName: string, newMethod: (...args: any[]) => void) => void>;
    beforeEach(() => {
      const hubConnection = <HubConnection>{
        start: () => {
          return new Promise((resolve) => {
            resolve();
          });
        },
        stop: () => {},
        off: (methodName: string) => {},
        on: (methodName: string, newMethod: (...args: any[]) => void) => {},
      };
      hubConnectionOnSpy = spyOn(hubConnection, 'on');
      const signalrService = TestBed.inject(ContentProcurementSignalrService);
      spyOn(signalrService, 'createHubConnection')
        .withArgs('1')
        .and.returnValue(hubConnection)
        .withArgs('2')
        .and.returnValue(<HubConnection>{
          ...hubConnection,
          start: () => {
            return new Promise((_, reject) => {
              reject();
            });
          },
        });
    });

    describe('Create Bom', () => {

        ['BomDefinitionCompleted', 'BomDefinitionFailed', 'BomDefinitionProgressUpdated', 'DeleteOrderCompleted'].forEach((event) => {
          it(`should emit event data for ${event}`, fakeAsync(() => {
            const subject = TestBed.inject(ContentProcurementSignalrReceiverService);
            let emit: string;
            subject.createBomRequest.next('1');
            subject.createBomFailed$.subscribe((bomStatus) => {
              emit = bomStatus;
            });
            tick();

            hubConnectionOnSpy.calls
              .allArgs()
              .find((args) => args[0] === event)[1]();
          }));
        });

        it(`should emit undefined as BOM status when there is a problem on hub connection`, fakeAsync(() => {
          const subject = TestBed.inject(ContentProcurementSignalrReceiverService);
          let emitSuccess: string;
          let emitFailed: string;
          subject.createBomFailed$.subscribe((failed) => {
            emitFailed = failed;
          });

          subject.createBomRequest.next('2');
          tick();

          expect(emitSuccess).toBeUndefined();
          expect(emitFailed).toBeUndefined();
        }));
    });
  });

  describe('Stop hub Connection', () => {
    let signalrReceiverService: ContentProcurementSignalrReceiverService;
    let hubConnection: HubConnection;

    beforeEach(fakeAsync(() => {
      hubConnection = <HubConnection>{
        start: () => {
          return new Promise((resolve) => {
            resolve();
          });
        },
        stop: () => {},
        off: (methodName: string) => {},
        on: (methodName: string, newMethod: (...args: any[]) => void) => {},
      };
      const signalrService = TestBed.inject(ContentProcurementSignalrService);
      spyOn(signalrService, 'createHubConnection')
        .withArgs('1')
        .and.returnValue(hubConnection)
        .withArgs('2')
        .and.returnValue(<HubConnection>{ ...hubConnection });
      spyOn(hubConnection, 'off');
      spyOn(hubConnection, 'stop');
      signalrReceiverService = TestBed.inject(ContentProcurementSignalrReceiverService);
      signalrReceiverService.createBomRequest$.subscribe();

      signalrReceiverService.createBomRequest.next('1');
      tick();
    }));

    it('should stop previous hub connection when correlation id removed', fakeAsync(() => {
      signalrReceiverService.createBomRequest.next(undefined);
      tick();

      expect(hubConnection.stop).toHaveBeenCalled();
    }));

    it('should clear previous status when correlation id removed', fakeAsync(() => {
      let emit: string;
      signalrReceiverService.createBomRequest$.subscribe((bomId) => {
        emit = bomId;
      });
      signalrReceiverService.createBomRequest.next(undefined);
      tick();

      expect(emit).toBeUndefined();
    }));
  });
});
