import {Directive, Output, EventEmitter, OnInit} from '@angular/core';

/**
 * A directive that allows an action to be taken after an element is created.
 */
@Directive({
  selector: '[init]'
})
export class InitDirective implements OnInit {

  @Output('init') initEvent: EventEmitter<any> = new EventEmitter();

  ngOnInit() {
      setTimeout(() => this.initEvent.emit(), 10);
  }
}
