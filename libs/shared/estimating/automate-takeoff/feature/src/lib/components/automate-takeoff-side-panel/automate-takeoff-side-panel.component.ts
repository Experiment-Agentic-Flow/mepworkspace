import { Component, EventEmitter, Input, OnDestroy, Output } from '@angular/core';
import { Subject } from 'rxjs';

@Component({
  selector: 'mep-automate-takeoff-side-panel',
  templateUrl: './automate-takeoff-side-panel.component.html',
  styleUrls: ['./automate-takeoff-side-panel.component.scss'],
})
export class AutomateTakeoffSidePanelComponent implements OnDestroy {
  @Input() isOpen = false;

  @Output() automateTakeoffPanelCancelled = new EventEmitter();

  private readonly unsubscribe = new Subject();

  constructor() {}

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }

  onPanelClosed() {
    this.automateTakeoffPanelCancelled.emit();
  }
}
