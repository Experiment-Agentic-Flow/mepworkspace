import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ContentSearchService } from '@hcworkspace/shared/content-search/feature';
import {combineLatest} from 'rxjs';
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

  @Output() public close = new EventEmitter<boolean>();
  //@Output() public takeOffItemSelected = new EventEmitter<any>();

  ngOnInit() {
    // Load search configuration for the content providers (this is necessary to render the search bar)
    this.stateService.contentProviders$.pipe(takeWhile(() => this.alive)).subscribe(providers => {
      providers.forEach(provider => this.contentSearchService.addSearchProvider(provider.contentSearchConfig));
    });
    this.contentSearchService.options.persistSearchState = true;

    //Listen to the event emitted by the content search
    // combineLatest([this.stateService.selectedEstimateId$, this.contentSearchService.events.searchItemAdded$])
    //     .pipe(takeWhile(() => this.alive))
    //     .subscribe(([selectedEstimateId, addedItem]) => {
    //      console.log(
    //          'Clicked Takeoff Item',
    //           addedItem,
    //           selectedEstimateId
    //       );
    //      //output an event here
    //     //  this.takeOffItemSelected.emit(addedItem);
    //     });
  }

  closePanel() {
    this.isPanelOpen = false;
    this.close.emit(true);
  }

  ngOnDestroy() {
    this.alive = false;
  }

}
