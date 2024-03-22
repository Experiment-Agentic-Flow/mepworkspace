import { Component, Input, OnChanges, OnDestroy, SimpleChanges, ViewChild } from '@angular/core';
import { AssemblyFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { WbsNode } from '@hcworkspace/hcui/wbs/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { Observable, Subject } from 'rxjs';
import { TakeoffAssembliesFeatureStateServiceInterface } from '../../application-services/state.service';
import { AssemblyTakeoffDetailComponent } from '../assembly-takeoff-detail/assembly-takeoff-detail.component';

@Component({
  selector: 'mep-edit-assembly-panel',
  templateUrl: './edit-assembly-panel.component.html',
  styleUrls: ['./edit-assembly-panel.component.scss'],
  providers: [AssemblyFacade],
})
export class EditAssemblyPanelComponent implements OnChanges, OnDestroy {
  isDestroyed$ = new Subject<void>();
  currency$: Observable<string>;
  selectedWbsKeys: string[];

  @Input() title: string;
  @Input() editItem: EstimateLineItem;
  @ViewChild(AssemblyTakeoffDetailComponent) detailComponent: AssemblyTakeoffDetailComponent;
  
  isAssemblyItemSearchVisible = false;
  editAssemblyPanelStorageKey = 'edit-assembly-panel';
  wbsNodes: WbsNode[];

  constructor(
    private stateService: TakeoffAssembliesFeatureStateServiceInterface,
    private assemblyFacade: AssemblyFacade
  ) {
    this.currency$ = this.stateService.currency$;
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.editItem) this.selectWbsKeys();
  }

  selectWbsKeys() {
    if (this.editItem.wbsMetadata) {
      this.selectedWbsKeys = [
        this.editItem.wbsMetadata['workBreakdown1']?.nodeId,
        this.editItem.wbsMetadata['workBreakdown2']?.nodeId,
        this.editItem.wbsMetadata['workBreakdown3']?.nodeId,
        this.editItem.wbsMetadata['workBreakdown4']?.nodeId,
      ].filter((id) => !!id);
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

  ngAfterViewInit() {
    // When an assembly is loaded for editing we want to force the user to
    // Make a change before we allow saving. This is adding a temporary error
    // on first load which gets cleared as soon as a value is changed.
    this.detailComponent.takeoffForm.setErrors({ nochanges: true });
  }
}
