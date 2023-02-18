import {
  Component,
  Input,
  OnDestroy,
} from '@angular/core';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { Subject } from 'rxjs';
import { withLatestFrom } from 'rxjs/operators';

@Component({
  selector: 'mep-libary-takeoff-panel',
  templateUrl: './library-takeoff-panel.component.html',
  styleUrls: ['./library-takeoff-panel.component.scss'],
})
export class LibraryTakeoffPanelComponent implements OnDestroy {
  @Input() panelHeight = 'calc(100vh - 86px)';
  @Input() panelTopPosition: string = '39px';
  @Input() isAutoFittingsEnabled = false;

  unsubscribe$ = new Subject();
  isTakeoffLoaded$ = this.sharedTakeoffFacade.isTakeoffLoaded$;

  constructor(private sharedTakeoffFacade: SharedTakeoffFacade) {}

  ngOnInit() {}

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
