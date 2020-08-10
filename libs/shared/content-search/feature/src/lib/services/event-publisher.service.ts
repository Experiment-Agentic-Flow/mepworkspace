import { Injectable } from "@angular/core";
import { filter, map, } from "rxjs/operators";
import { Subject, Observable } from "rxjs";

@Injectable({ providedIn: 'root' })
export class EventPublisherService {

  private eventSource = new Subject<{ key: string, args: any }>();
  private eventStreamMap = new Map<string, Observable<any>>();

  getEventObservable(key: string) {
    let eventStream$ = this.eventStreamMap.get(key);

    if (!eventStream$) {
      eventStream$ = this.eventSource.asObservable().pipe(
        filter(x => x.key === key),
        map(x => x.args)
      );
      this.eventStreamMap.set(key, eventStream$);
    }

    return eventStream$;
  }

  publishEvent(key: string, args: any) {
    this.eventSource.next({ key, args });
  }

  completeEventStreams() {
    this.eventSource.complete();
    this.eventStreamMap.clear();
    this.eventSource = new Subject<{ key: string, args: any }>(); 
  }
}