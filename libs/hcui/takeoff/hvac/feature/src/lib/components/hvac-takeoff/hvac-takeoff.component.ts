import { Component, OnInit, Input } from '@angular/core';
import { take } from 'rxjs/operators';

import { TranslocoService } from '@ngneat/transloco';
import { ContentSearchOptions } from '@hcworkspace/shared/content-search/feature';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-hvac-takeoff',
  templateUrl: './hvac-takeoff.component.html',
  styleUrls: ['./hvac-takeoff.component.scss'],
})
export class HvacTakeoffComponent implements OnInit {

  @Input() panelHeight = 'calc(100vh - 86px)';

  contentSearchOptions = new ContentSearchOptions();

  constructor(private stateService: StateService, private translocoService: TranslocoService) {}

  onContentSearchReady(options: ContentSearchOptions) {}

  ngOnInit() {
    this.contentSearchOptions.actions.addSearchItem.text =
      this.translocoService.translateObject('takeoff.addTakeoffButton');
    this.stateService.hvacContentProviders$.pipe(take(1)).subscribe((providers) => {
      this.contentSearchOptions.providers = providers.map((p) => p.contentSearchConfig);
    });
  }

  private toggleVisibilityOnOpenChange() {
    this.sharedTakeoffPanelFacade.isTakeoffPanelOpen$.pipe(distinctUntilChanged()).subscribe((isOpen) => {
      this.isOpen = isOpen;
    });
  }
}
