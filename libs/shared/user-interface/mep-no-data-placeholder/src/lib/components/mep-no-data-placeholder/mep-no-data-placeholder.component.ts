import { Component, Input } from '@angular/core';

@Component({
  selector: 'mep-no-data-placeholder',
  templateUrl: './mep-no-data-placeholder.component.html',
  styleUrls: ['./mep-no-data-placeholder.component.scss'],
  standalone: false
})
export class MepNoDataPlaceholderComponent{
  @Input() title: string;
  @Input() message: string;

  constructor() {}
}
