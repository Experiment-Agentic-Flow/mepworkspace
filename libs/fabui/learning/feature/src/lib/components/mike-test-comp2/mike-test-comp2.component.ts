import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { DataAccessFacade } from '@hcworkspace/fabui/learning/data-access';
import { Observable } from 'rxjs';

@Component({
  selector: 'fabui-mike-test-comp2',
  standalone: true,
  templateUrl: './mike-test-comp2.component.html',
  styleUrls: ['./mike-test-comp2.component.scss'],
  imports: [CommonModule],
})
export class MikeTestComp2Component {
  stringArray$: Observable<string[]>;

  constructor(private dataAccessFacade: DataAccessFacade) {
    dataAccessFacade.getSampleStrings();
    this.stringArray$ = dataAccessFacade.sampleStrings$;
  }
}
