import { Component, Input, EventEmitter, Output, ChangeDetectionStrategy } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { NgClass, AsyncPipe } from '@angular/common';
import { TranslocoDirective } from '@jsverse/transloco';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'trimble-info-box',
  templateUrl: './trimble-info-box.component.html',
  styleUrls: ['./trimble-info-box.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [NgClass, TranslocoDirective, RouterLink, AsyncPipe],
})
export class TrimbleInfoBoxComponent {
  isExpanded$ = new BehaviorSubject(false);

  @Input() boxType: 'info' | 'warning' | 'error' = 'info';
  @Input() headerText: string;
  @Input() visible: boolean;
  @Input() actionText: string;
  @Output() actionClicked: EventEmitter<any> = new EventEmitter<any>();

  constructor() {}
}
