import {Directive, Output, EventEmitter, OnInit} from '@angular/core';

/**
 * A directive that allows an action to be taken after an element is created.
 */
@Directive({
  // tslint:disable-next-line: directive-selector
  selector: '[init]'
})
export class InitDirective implements OnInit {

  @Output('init') initEvent: EventEmitter<any> = new EventEmitter();

  ngOnInit() {
      setTimeout(() => this.initEvent.emit(), 10);
  }
}
