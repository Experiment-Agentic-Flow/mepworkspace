import { Component } from '@angular/core';
import { CoreTakeoffFacade, TakeoffPanelFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/core/model';
import { takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { HvacTakeoffFacade } from '@hcworkspace/hcui/takeoff/hvac/data-access';
import { HvacTakeoffToolbarOptions } from '../../models/HvacTakeoffToolbarOptions';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';


@Component({
  selector: 'mep-hvac-takeoff-panel',
  templateUrl: './hvac-takeoff-panel.component.html',
  styleUrls: ['./hvac-takeoff-panel.component.scss'],
  standalone: false
})
export class HvacTakeoffPanelComponent {

  unsubscribe$ = new Subject<void>();
  takeoffDetail: ActiveTakeoff;
  activeToolbarOption = HvacTakeoffToolbarOptions.Dimensions;

  constructor(
    private hvacTakeoffFacade: HvacTakeoffFacade,
    private coreTakeoffFacade: CoreTakeoffFacade,
  ) {}

  onTakeoffItemCommitted(annotationGroups: AnnotationGroup[] | null) {
    this.hvacTakeoffFacade.takeoffCommitted(annotationGroups);
  }

  ngOnInit(): void {
    this.coreTakeoffFacade.activeTakeoff$.pipe(takeUntil(this.unsubscribe$)).subscribe((activeTakeoff) => {
      this.takeoffDetail = activeTakeoff;
      //To make sure Dimensions is the default tab when opening the takeoff panel
      if (!this.takeoffDetail.id){
        this.activeToolbarOption = HvacTakeoffToolbarOptions.Dimensions;
      }
    });
  }

  onActiveToolbarOptionChange(e) {
    this.activeToolbarOption = e;
  }

  get toolbarOptions() {
    return HvacTakeoffToolbarOptions;
  }


  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
