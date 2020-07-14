import { TestBed } from "@angular/core/testing";
import { ComponentRegistrationService } from "./component-registration.service";
import { EventPublisherService } from "./event-publisher.service";

describe('EventPublisherService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        EventPublisherService
      ]
    });
  });

  it('should provide a single observable for the specified event', () => {
    const subject = TestBed.get(EventPublisherService) as EventPublisherService;
    const eventStreamA$ = subject.getEventObservable('expected-event-key')
    const eventStreamB$ = subject.getEventObservable('expected-event-key')

    expect(eventStreamA$).toEqual(eventStreamB$);
  });

  it('should provider an observable that ONLY emits when publications occur for the specified event', () => {
    const subject = TestBed.get(EventPublisherService) as EventPublisherService;
    const eventStream$ = subject.getEventObservable('expected-event-key')
    const emits = [];
    eventStream$.subscribe(x => emits.push(x));

    subject.publishEvent('other-event-key', {});
    subject.publishEvent('expected-event-key', {});

    expect(emits.length).toEqual(1);
  });

  it('should provide an observable that emits the event args', () => {
    const subject = TestBed.get(EventPublisherService) as EventPublisherService;
    const eventStream$ = subject.getEventObservable('expected-event-key')
    const emits = [];
    eventStream$.subscribe(x => emits.push(x));

    subject.publishEvent('expected-event-key', {});

    expect(emits[0]).toEqual({});
    
  });

  it('should complete all streams so that subscribers will be unsubscribed', () => {
    const subject = TestBed.get(EventPublisherService) as EventPublisherService;
    const eventStream$ = subject.getEventObservable('expected-event-key')
    
    let isCompleted = false;
    const emits = [];
    eventStream$.subscribe(()=>{}, ()=>{}, ()=> isCompleted = true);
    
    subject.publishEvent('expected-event-key', {});
    subject.completeEventStreams();

    expect(isCompleted).toBeTruthy();
    expect(emits).toBeTruthy();
  });
});