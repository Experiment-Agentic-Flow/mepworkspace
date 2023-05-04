import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { Subject } from 'rxjs';

@Component({
  selector: 'mep-assembly-takeoff-panel',
  templateUrl: './assembly-takeoff-panel.component.html',
  styleUrls: ['./assembly-takeoff-panel.component.scss'],
})
export class AssemblyTakeoffPanelComponent implements OnDestroy, OnInit {
  isDestroyed$ = new Subject<void>();
  assemblyItemsHeading = '';

  constructor(private translocoService: TranslocoService) {}

  ngOnInit() {
    this.assemblyItemsHeading = this.translocoService.translateObject(
      `assembliesTakeoffFeature.assemblyDetails.header`
    );
    //this.assemblyItemsHeading = 'Details';
  }

  ngOnDestroy() {
    this.isDestroyed$.next();
  }
}
