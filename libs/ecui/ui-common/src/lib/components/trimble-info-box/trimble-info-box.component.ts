import { Component, Input, EventEmitter, Output } from "@angular/core";
import { BehaviorSubject} from "rxjs";

@Component({
  // tslint:disable-next-line: component-selector
  selector: 'trimble-info-box',
  templateUrl: './trimble-info-box.component.html',
  styleUrls: ['./trimble-info-box.component.scss'],
  standalone: false
})
export class TrimbleInfoBoxComponent {
  isExpanded$ = new BehaviorSubject(false);

  @Input() boxType: 'info' | 'warning' | 'error' = 'info';
  @Input() headerText: string;
  @Input() visible: boolean;
  @Input() actionText: string;
  @Output() actionClicked: EventEmitter<any> = new EventEmitter<any>();
  
  constructor() { }
}