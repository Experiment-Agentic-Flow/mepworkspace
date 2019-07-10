import {
    Directive,
    ElementRef,
    Input,
    OnChanges,
    SimpleChanges,
    OnDestroy
  } from "@angular/core";
  
  import "jquery";
  declare var $: any;
  
  /**
   * A directive that maps a JQuery event to a DOM event.
   * This allows for binding to a JQuery event on an element.
   * 
   * The original JQuery event is included in the "detail.jqueryEvent"
   * value of the $event.
   */
  @Directive({
    selector: "[jquery-event-to-dom-event]"
  })
  export class JQueryEventToDomEventDirective implements OnChanges, OnDestroy {
  
    constructor(private _host: ElementRef) {}
  
    private eventHandler = (e: any): any => {
      console.log(e);
      var ce = new CustomEvent(this.eventName, {
        bubbles: true,
        cancelable: true,
        detail: {
          jqueryEvent: e
        }
      });

      //console.log(ce.detail);

      var result = this._host.nativeElement.dispatchEvent(ce);
      console.log(result);
      return result;
    }
    
    @Input("jquery-event-to-dom-event") eventName: string;
  
    ngOnChanges(changes: SimpleChanges): void {
      var eventName = changes["eventName"];
      if (!eventName) return;
  
      if(eventName.previousValue)
        this.cleanUpEvent(eventName.previousValue);
  
      $(this._host.nativeElement).on(
        eventName.currentValue,
        this.eventHandler
      );
    }
  
    ngOnDestroy(): void {
      this.cleanUpEvent(this.eventName);
    }

    private cleanUpEvent(eventName: string) {
      $(this._host.nativeElement).off(
        eventName,
        this.eventHandler
      );
    }
  }
  