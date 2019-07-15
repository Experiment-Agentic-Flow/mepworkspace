import {
  Component,
  OnInit,
  Input,
  SimpleChanges,
  OnChanges
} from '@angular/core';

@Component({
  selector: 'contentselectorworkspacenew-ok-cancel-buttons',
  templateUrl: './ok-cancel-buttons.component.html',
  styleUrls: ['./ok-cancel-buttons.component.scss']
})
export class OkCancelButtonsComponent implements OnInit {
  buttonDisabled = false;
  @Input() primaryButtonTextName: string;
  @Input() secondaryButtonTextName: string;

  constructor() {}
  ngOnInit() {}
}
