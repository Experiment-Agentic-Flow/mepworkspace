import { Component, Input, OnDestroy, OnInit } from '@angular/core';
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
export class EditAssemblyPanelComponent implements OnInit, OnDestroy {
  isDestroyed$ = new Subject<void>();
  currency$: Observable<string>;
  selectedItems: WbsNode[];
  
  @Input() title: string;
  @Input() editItem: EstimateLineItem;

  isAssemblyItemSearchVisible = false;
  editAssemblyPanelStorageKey = 'edit-assembly-panel';
 
  constructor(
    private stateService: TakeoffAssembliesFeatureStateServiceInterface,
    private assemblyFacade: AssemblyFacade
  ) { }

  ngOnInit() {
    this.currency$ = this.stateService.currency$;
  }

  ngOnChanges() {
    this.stateService.customerWbsNodes$.pipe(takeUntil(this.isDestroyed$)).subscribe((wbsNodes) => {
      if (this.editItem.wbsMetadata != null) {
        this.selectedItems = wbsNodes.filter(
          (node) =>
            node.id === this.editItem.wbsMetadata['workBreakdown1']?.nodeId ||
            node.id === this.editItem.wbsMetadata['workBreakdown2']?.nodeId ||
            node.id === this.editItem.wbsMetadata['workBreakdown3']?.nodeId ||
            node.id === this.editItem.wbsMetadata['workBreakdown4']?.nodeId
        );
      }
    });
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