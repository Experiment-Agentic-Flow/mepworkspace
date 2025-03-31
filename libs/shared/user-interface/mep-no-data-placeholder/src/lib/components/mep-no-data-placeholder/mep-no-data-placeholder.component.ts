import { Component, input,  } from '@angular/core';

@Component({
  selector: 'mep-no-data-placeholder',
  templateUrl: './mep-no-data-placeholder.component.html',
  styleUrls: ['./mep-no-data-placeholder.component.scss'],
  standalone: true
})
export class MepNoDataPlaceholderComponent{
  readonly title = input<string>('');
  readonly message = input<string>('');
}
