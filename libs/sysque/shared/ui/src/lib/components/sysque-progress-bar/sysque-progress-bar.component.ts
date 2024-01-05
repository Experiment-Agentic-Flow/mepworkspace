import {
  AfterViewInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnInit,
  Output,
  Renderer2,
  ViewChild,
  ViewEncapsulation,
} from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Component({
  selector: 'sysque-progress-bar',
  templateUrl: './sysque-progress-bar.component.html',
  styleUrls: ['./sysque-progress-bar.component.scss'],
})
export class SysqueProgressBarComponent {
  @Input() actionName: string;
  @Input() actionText: string;
  @Input() value: string;

  format() {
    return '';
  }
}
