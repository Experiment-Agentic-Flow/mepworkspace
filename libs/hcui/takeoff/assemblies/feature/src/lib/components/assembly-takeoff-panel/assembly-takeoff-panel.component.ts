import { Component, Input, OnDestroy } from '@angular/core';
import { AssemblyTakeoffFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { Subject } from 'rxjs';

@Component({
  selector: 'mep-assembly-takeoff-panel',
  templateUrl: './assembly-takeoff-panel.component.html',
  styleUrls: ['./assembly-takeoff-panel.component.scss'],
})
export class AssemblyTakeoffPanelComponent implements OnDestroy {
  isDestroyed$ = new Subject<void>();

  constructor(private assemblyTakeoffFacade: AssemblyTakeoffFacade) {}

  onTakeoffCommitted() {
    this.assemblyTakeoffFacade.takeoffCommitted();
  }

  ngOnDestroy() {
    this.isDestroyed$.next();
  }
}
