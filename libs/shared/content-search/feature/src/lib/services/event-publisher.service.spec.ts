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

  it('should provide a single observable for all requests to the specified event', () => {
    const subject = TestBed.get(EventPublisherService) as EventPublisherService;
    
    // Act
    const eventStreamFirst$ = subject.getEventObservable('event-key')
    const eventStreamSecond$ = subject.getEventObservable('event-key')

    // Assert
    expect(eventStreamFirst$).toEqual(eventStreamSecond$);
  });

  it('should provider an observable that ONLY emits when publications occur for the specified event', () => {
    const subject = TestBed.get(EventPublisherService) as EventPublisherService;
    const eventStream$ = subject.getEventObservable('expected-event-key')
    const emits = [];
    eventStream$.subscribe(x => emits.push(x));

    // Act
    subject.publishEvent('other-event-key', {});
    subject.publishEvent('expected-event-key', {});

    // Assert
    expect(emits.length).toEqual(1);
  });

  it('should provide an observable that emits the event args', () => {
    const subject = TestBed.get(EventPublisherService) as EventPublisherService;
    const eventStream$ = subject.getEventObservable('event-key')
    const emits = [];
    eventStream$.subscribe(x => emits.push(x));

    // Act
    subject.publishEvent('event-key', {});

    // Assert
    expect(emits[0]).toEqual({});
  });

  it('should complete all streams so that subscribers are unsubscribed and no longer receive updates', () => {
    const subject = TestBed.get(EventPublisherService) as EventPublisherService;
    const eventStreamA$ = subject.getEventObservable('event-key-a')
    const eventStreamB$ = subject.getEventObservable('event-key-b')
    
    const emits = []
    eventStreamA$.subscribe(data => emits.push(data));
    eventStreamB$.subscribe(data => emits.push(data));
    
    subject.publishEvent('event-key-a', {});
    subject.publishEvent('event-key-b', {});
    
    // Act
    subject.completeEventStreams();
    subject.publishEvent('event-key-a', {});
    subject.publishEvent('event-key-b', {});

    // Assert
    expect(emits.length).toEqual(2);
  });
});