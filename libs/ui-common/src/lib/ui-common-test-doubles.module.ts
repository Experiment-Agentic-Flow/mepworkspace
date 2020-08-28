import { NgModule, Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  // tslint:disable-next-line:component-selector
  selector: 'trimble-button',
  template: ''
})
export class TrimbleButtonTestDoubleComponent {
  @Input() className = '';
  @Input() type = 'button';
  @Input() disabled = false;
  // tslint:disable-next-line:no-output-on-prefix
  @Output() onClick = new EventEmitter<any>();
}

@Component({
  // tslint:disable-next-line:component-selector
  selector: 'mep-content-search',
  template: ''
})
export class ContentSearchTestDoubleComponent {

}

@NgModule({
  imports: [CommonModule],
  declarations: [TrimbleButtonTestDoubleComponent, ContentSearchTestDoubleComponent],
  exports:[TrimbleButtonTestDoubleComponent, ContentSearchTestDoubleComponent]
})
export class UiCommonTestDoublesModule {}
