import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import {
  DistributorPricingFacade,
  DistributorPricingService,
} from '@hcworkspace/shared/content/distributor/pricing/data-access';
import { HubConnection } from '@microsoft/signalr';
import { MockService } from 'ng-mocks';
import { EMPTY } from 'rxjs';
import { CreateBomSignalRReceiverService } from './create-bom-signalr-receiver.service';
import { CreateBomSignalrBuilderService } from './create-bom-signalr.service';

describe('CreateBomSignalRReceiverService', () => {

  beforeEach(() => {
    const createBomSignalrBuilderServiceStub = MockService(CreateBomSignalrBuilderService, {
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
        CreateBomSignalRReceiverService,
        {
          provide: CreateBomSignalrBuilderService,
          useFactory: () => createBomSignalrBuilderServiceStub,
        },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(CreateBomSignalRReceiverService);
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
      const bomDefinitionSignalrBuilderService = TestBed.inject(CreateBomSignalrBuilderService);
      spyOn(bomDefinitionSignalrBuilderService, 'createHubConnection')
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

        ['BomDefinitionCompleted', 'BomDefinitionFailed' ].forEach((event) => {
          it(`should emit event data for ${event}`, fakeAsync(() => {
            const subject = TestBed.inject(CreateBomSignalRReceiverService);
            let emit: string;
            subject.createBomRequest.next('1');
            subject.createBomSuccessful$.subscribe((bomStatus) => {
              emit = bomStatus;
            });
            tick();

            hubConnectionOnSpy.calls
              .allArgs()
              .find((args) => args[0] === event)[1]();
          }));
        });
        
        it(`should emit undefned as pricing status when there is a problem on hub connection`, fakeAsync(() => {
          const subject = TestBed.inject(CreateBomSignalRReceiverService);
          let emitSuccess: string;
          let emitFailed: string;
          subject.createBomSuccessful$.subscribe((success) => {
            emitSuccess = success;
          });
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
    let createBomSignalRReceiverService: CreateBomSignalRReceiverService;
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
      const createBomSignalrBuilderService = TestBed.inject(CreateBomSignalrBuilderService);
      spyOn(createBomSignalrBuilderService, 'createHubConnection')
        .withArgs('1')
        .and.returnValue(hubConnection)
        .withArgs('2')
        .and.returnValue(<HubConnection>{ ...hubConnection });
      spyOn(hubConnection, 'off');
      spyOn(hubConnection, 'stop');
      createBomSignalRReceiverService = TestBed.inject(CreateBomSignalRReceiverService);
      createBomSignalRReceiverService.createBomRequest$.subscribe();

      createBomSignalRReceiverService.createBomRequest.next('1');
      tick();
    }));

    it('should stop previous hub connection when correlation id removed', fakeAsync(() => {
      createBomSignalRReceiverService.createBomRequest.next(undefined);
      tick();

      expect(hubConnection.stop).toHaveBeenCalled();
    }));

    it('should clear previous status when correlation id removed', fakeAsync(() => {
      let emit: string;
      createBomSignalRReceiverService.createBomRequest$.subscribe((bomId) => {
        emit = bomId;
      });
      createBomSignalRReceiverService.createBomRequest.next(undefined);
      tick();

      expect(emit).toBeUndefined();
    }));
  });
});
