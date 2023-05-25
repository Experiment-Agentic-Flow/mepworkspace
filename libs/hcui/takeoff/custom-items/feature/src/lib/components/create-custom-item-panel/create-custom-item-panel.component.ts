import { Component, OnInit, OnDestroy, Input } from '@angular/core';
import { Subject } from 'rxjs';

@Component({
  selector: 'mep-create-custom-item-panel',
  templateUrl: './create-custom-item-panel.component.html',
  styleUrls: ['./create-custom-item-panel.component.scss'],
})
export class CreateCustomItemPanelComponent implements OnInit, OnDestroy {
  private unsubscribe$ = new Subject();
  @Input() isAutoFittingsEnabled = false;

  constructor() {}

  ngOnInit(): void {}

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
