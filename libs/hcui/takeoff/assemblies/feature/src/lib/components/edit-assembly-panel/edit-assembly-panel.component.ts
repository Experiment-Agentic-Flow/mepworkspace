import { Component, Input, OnChanges, OnDestroy, SimpleChanges } from '@angular/core';
import { TakeoffAssembliesFeatureStateServiceInterface } from '../../application-services/state.service';
import { Observable, Subject } from 'rxjs';
import { AssemblyFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { WbsNode } from '@hcworkspace/hcui/wbs/model';
import { takeUntil } from 'rxjs/operators';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';

@Component({
  selector: 'mep-edit-assembly-panel',
  templateUrl: './edit-assembly-panel.component.html',
  styleUrls: ['./edit-assembly-panel.component.scss'],
  providers: [AssemblyFacade]
})
export class EditAssemblyPanelComponent implements OnChanges, OnDestroy {
  isDestroyed$ = new Subject<void>();
  currency$: Observable<string>;
  selectedWbsItems: WbsNode[];
  
  @Input() title: string;
  @Input() editItem: EstimateLineItem;

  isAssemblyItemSearchVisible = false;
  editAssemblyPanelStorageKey = 'edit-assembly-panel';
  wbsNodes: WbsNode[];

  constructor(
    private stateService: TakeoffAssembliesFeatureStateServiceInterface,
    private assemblyFacade: AssemblyFacade
  ) { 
    this.currency$ = this.stateService.currency$;
    this.stateService.customerWbsNodes$.pipe(takeUntil(this.isDestroyed$)).subscribe((wbsNodes) => {
      this.wbsNodes = wbsNodes;
      this.selectWbsItems();
    });    
  }

  ngOnChanges(changes: SimpleChanges) {  
    if (changes.editItem)
      this.selectWbsItems();
  }

  selectWbsItems() {
    if (this.wbsNodes && this.editItem?.wbsMetadata) {
      this.selectedWbsItems = this.wbsNodes.filter(
        (node) =>
          node.id === this.editItem.wbsMetadata['workBreakdown1']?.nodeId ||
          node.id === this.editItem.wbsMetadata['workBreakdown2']?.nodeId ||
          node.id === this.editItem.wbsMetadata['workBreakdown3']?.nodeId ||
          node.id === this.editItem.wbsMetadata['workBreakdown4']?.nodeId
      );  
    }  
  }

  onTakeoffCommitted() {
    this.assemblyFacade.takeoffEdited();
  }

  onAddAssemblyItemClicked() {
    this.isAssemblyItemSearchVisible = true;
  }

  onAssemblyItemSearchClosed() {
    this.isAssemblyItemSearchVisible = false;
  }

  ngOnDestroy() {
    this.isDestroyed$.next();
  }
}