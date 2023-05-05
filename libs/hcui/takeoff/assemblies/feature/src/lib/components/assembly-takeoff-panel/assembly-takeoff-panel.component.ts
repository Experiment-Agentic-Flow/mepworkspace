import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { Subject } from 'rxjs';

@Component({
  selector: 'mep-assembly-takeoff-panel',
  templateUrl: './assembly-takeoff-panel.component.html',
  styleUrls: ['./assembly-takeoff-panel.component.scss'],
})
export class AssemblyTakeoffPanelComponent implements OnDestroy {
  isDestroyed$ = new Subject<void>();

  constructor(private translocoService: TranslocoService) { }

  ngOnDestroy() {
    this.isDestroyed$.next();
  }
}
