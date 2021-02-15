import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ContentSearchService } from '@hcworkspace/shared/content-search/feature';
import { takeWhile } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'hcworkspace-graphical-panel-bottom',
  templateUrl: './graphical-panel-bottom.component.html',
  styleUrls: ['./graphical-panel-bottom.component.scss']
})
export class GraphicalPanelBottomComponent implements OnInit {

  alive: boolean = true;

  constructor(private contentSearchService: ContentSearchService,
    private stateService: StateService) { }

  @Input('isPanelOpen') public isPanelOpen = true;
  @Input('activePanel') public activePanel = "search";
  @Input('auditTrail') public auditTrail;
  
  @Output() public close = new EventEmitter<boolean>();

  ngOnInit() {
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
