import { Directive, ElementRef, Input, OnChanges, SimpleChanges, OnDestroy } from '@angular/core';

import $ from 'jquery';

/**
 * A directive that maps a JQuery event to a DOM event.
 * This allows for binding to a JQuery event on an element.
 *
 * The original JQuery event is included in the "detail.jqueryEvent"
 * value of the $event.
 */
@Directive({
  // tslint:disable-next-line: directive-selector
  selector: '[jquery-event-to-dom-event]'
})
export class JQueryEventToDomEventDirective implements OnChanges, OnDestroy {
  // It supports multiple events "show.bs.dropdown, hide.bs.dropdown"
  @Input('jquery-event-to-dom-event') eventName: string;
  // public for unit test assertion
  public evtNames: string[] = [];
  constructor(private _host: ElementRef) {}

  private eventHandler = (e: any): any => {
    const evn = this.evtNames.firstOrDefault(en => en.startsWith(e.type));
    if (!evn) return;

    const ce = new CustomEvent(evn, {
      bubbles: true,
      cancelable: true,
      detail: {
        jqueryEvent: e
      }
    });

    //console.log(ce.detail);

    const result = this._host.nativeElement.dispatchEvent(ce);
    return result;
  };

  ngOnChanges(changes: SimpleChanges): void {
    const eventName = changes['eventName'];
    if (!eventName) return;

    this.eventName.split(',').forEach(tok => {
      tok = tok.trim();
      if (tok.length) this.evtNames.push(tok);
    });

    if (eventName.previousValue) {
      this.cleanUpEvent(eventName.previousValue);
    }

    this.evtNames.forEach(en => $(this._host.nativeElement).on(en, this.eventHandler));
  }

  ngOnDestroy(): void {
    this.cleanUpEvent(this.eventName);
  }

  private cleanUpEvent(eventName: string) {
    eventName.split(',').forEach(tok => {
      tok = tok.trim();
      if (tok.length) {
        $(this._host.nativeElement).off(tok, this.eventHandler);
      }
    });
  }
}
