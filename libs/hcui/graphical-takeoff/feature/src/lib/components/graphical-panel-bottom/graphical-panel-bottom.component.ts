import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ContentSearchService } from '@hcworkspace/shared/content-search/feature';
import { TranslocoService } from '@ngneat/transloco';
import { takeWhile } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'hcworkspace-graphical-panel-bottom',
  templateUrl: './graphical-panel-bottom.component.html',
  styleUrls: ['./graphical-panel-bottom.component.scss']
})
export class GraphicalPanelBottomComponent implements OnInit {

  alive: boolean = true;
  visible: boolean;

  constructor(private contentSearchService: ContentSearchService,
    private stateService: StateService,
    private translocoService: TranslocoService,
  ) { }

  @Input() isPanelOpen = true;
  @Input() activePanel = "search";
  @Input() auditTrail;
  @Input() customItemsDataSource;
  @Input() deselectCustomItemRow;
  
  @Output() public close = new EventEmitter<boolean>();
  @Output() customItemSelected = new EventEmitter<boolean>();

  ngOnInit() {
    const options = this.contentSearchService.options;
    options.actions.addSearchItem.text = this.translocoService.translateObject('takeoff.addTakeoffButton');
     // Load search configuration for the content providers (this is necessary to render the search bar)
    this.stateService.contentProviders$.pipe(takeWhile(() => this.alive)).subscribe(providers => {
      providers.forEach(provider => this.contentSearchService.addSearchProvider(provider.contentSearchConfig));
    });
    this.contentSearchService.options.persistSearchState = true;
  }

  closePanel() {
    this.isPanelOpen = false;
    this.close.emit(true);
  }

  ngOnDestroy() {
    this.alive = false;
  }

}
