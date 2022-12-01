import { Component, OnInit, Input } from '@angular/core';
import { take } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';
import { ContentSearchOptions } from '@hcworkspace/shared/content-search/feature';
import { StateService } from '../../application-services/state.service';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';

@Component({
  selector: 'mep-hvac-takeoff',
  templateUrl: './hvac-takeoff.component.html',
  styleUrls: ['./hvac-takeoff.component.scss'],
})
export class HvacTakeoffComponent implements OnInit {

  @Input() panelHeight = 'calc(100vh - 86px)';

  contentSearchOptions = new ContentSearchOptions();

  constructor(
    private stateService: StateService, 
    private translocoService: TranslocoService,
    private sharedTakeoffFacade: SharedTakeoffFacade,
   
    ) {}

    onContentSearchReady(options: ContentSearchOptions) {
      options?.api?.events.searchItemAdded$.subscribe((e) => {
        const searchedItem = e.data as any;
  
        // ! Dispatch "startTakeoff" command containing basic content details. Details will be saved to the shared "activeTakeoff" state.
        // This will result in a "takeoffStarted" event to be published that consumers such as this library or graphical can subscribe to
        this.sharedTakeoffFacade.startTakeoff();  
      });
  
    
      
    }
  ngOnInit() {
    this.contentSearchOptions.actions.addSearchItem.text =
      this.translocoService.translateObject('takeoff.addTakeoffButton');
    this.stateService.hvacContentProviders$.pipe(take(1)).subscribe((providers) => {
      this.contentSearchOptions.providers = providers.map((p) => p.contentSearchConfig);
    });
  }

  
}
