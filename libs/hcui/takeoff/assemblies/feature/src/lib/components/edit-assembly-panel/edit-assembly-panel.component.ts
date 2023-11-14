import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { TakeoffAssembliesFeatureStateServiceInterface } from '../../application-services/state.service';
import { Observable, Subject } from 'rxjs';
import { AssemblyFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { WbsNode, WbsNodeExtended } from '@hcworkspace/hcui/wbs/model';
import { TakeoffWbsBuilderService } from '@hcworkspace/takeoff/orchestrator/data-access';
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
  @Input() title: string;
  @Input() editItem: EstimateLineItem;
  isSelectedWbsNodeSet = false;
  selectedItems: WbsNode[];

  isAssemblyItemSearchVisible = false;
  editAssemblyPanelStorageKey = 'edit-assembly-panel';
 
  constructor(
    private stateService: TakeoffAssembliesFeatureStateServiceInterface,
    private assemblyFacade: AssemblyFacade,
    private takeoffWbsService: TakeoffWbsBuilderService,
  ) { }

  ngOnInit() {
    this.currency$ = this.stateService.currency$;

    console.log('edit', this.editItem)
    this.stateService.customerWbsNodes$.pipe(takeUntil(this.isDestroyed$)).subscribe((wbsNodes) => {
      console.log('customerWBS', wbsNodes)
      if (!this.isSelectedWbsNodeSet) {
        console.log('duplciate', this.editItem.wbsMetadata)
        if (this.editItem.wbsMetadata != null) {
          this.selectedItems = wbsNodes.filter(
            (node) =>
              node.id === this.editItem.wbsMetadata['workBreakdown1']?.nodeId ||
              node.id === this.editItem.wbsMetadata['workBreakdown2']?.nodeId ||
              node.id === this.editItem.wbsMetadata['workBreakdown3']?.nodeId ||
              node.id === this.editItem.wbsMetadata['workBreakdown4']?.nodeId
          );
        }
        console.log('after', this.selectedItems)
        // this.duplicateAuditTrailForm.addControl('workBreakdowns', new FormGroup({}));
        this.isSelectedWbsNodeSet = true;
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