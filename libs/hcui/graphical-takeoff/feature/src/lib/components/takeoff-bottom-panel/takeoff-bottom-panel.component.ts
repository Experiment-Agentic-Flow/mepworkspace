import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ContentSearchService } from '@hcworkspace/shared/content-search/feature';
import { TranslocoService } from '@ngneat/transloco';
import { take } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'takeoff-bottom-panel',
  templateUrl: './takeoff-bottom-panel.component.html',
  styleUrls: ['./takeoff-bottom-panel.component.scss']
})
export class TakeoffBottomPanelComponent implements OnInit {

  alive: boolean = true;
  visible: boolean;

  constructor(private contentSearchService: ContentSearchService,
    private stateService: StateService,
    private translocoService: TranslocoService,
  ) { }
  @Input() activePanel = "search";
  @Input() customItemsDataSource;
  @Input() deselectCustomItemRow;
  @Input() isPanelOpen = true;

  @Output() public close = new EventEmitter<boolean>();
  @Output() customItemSelected = new EventEmitter<boolean>();
  @Output() removeRowFromAuditTrail = new EventEmitter<any>();

  ngOnInit() {
    const options = this.contentSearchService.options;
    options.actions.addSearchItem.text = this.translocoService.translateObject('takeoff.addTakeoffButton');

    // Load search configuration for the content providers (this is necessary to render the search bar)
    this.stateService.contentProviders$.pipe(take(1)).subscribe(providers => {
      this.contentSearchService.addSearchProviders(providers.map(p => p.contentSearchConfig));
    });
  }

  closePanel() {
    this.isPanelOpen = false;
    this.close.emit(true);
  }

  onRemoveRow(estimateLineItem){
    this.removeRowFromAuditTrail.emit(estimateLineItem);
  }

  ngOnDestroy() {
    this.alive = false;
  }

}
