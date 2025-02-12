import { Component, Input, OnChanges, OnDestroy, Signal, SimpleChanges, ViewChild } from '@angular/core';
import { AssemblyFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { WbsNode } from '@hcworkspace/hcui/wbs/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { Observable, Subject } from 'rxjs';
import { TakeoffAssembliesFeatureStateServiceInterface } from '../../application-services/state.service';
import { AssemblyTakeoffDetailComponent } from '../assembly-takeoff-detail/assembly-takeoff-detail.component';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

@Component({
  selector: 'mep-edit-assembly-panel',
  templateUrl: './edit-assembly-panel.component.html',
  styleUrls: ['./edit-assembly-panel.component.scss'],
  providers: [AssemblyFacade],
})
export class EditAssemblyPanelComponent implements OnChanges, OnDestroy {
  @ViewChild(AssemblyTakeoffDetailComponent) detailComponent: AssemblyTakeoffDetailComponent;
  isDestroyed$ = new Subject<void>();
  currency: Signal<string>;
  selectedWbsKeys: string[];

  @Input() title: string;
  @Input() editItem: EstimateLineItem;
  
  isAssemblyItemSearchVisible = false;
  editAssemblyPanelStorageKey = 'edit-assembly-panel';
  wbsNodes: WbsNode[];

  constructor(
    private estimatesApi: EstimatesApi,
    private assemblyFacade: AssemblyFacade
  ) {
    this.currency = this.estimatesApi.currency;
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
    // When an assembly is loaded for editing, we want to force the user to make a change before we allow saving even though the form is valid.
    // The below is a temporary workaround to resolve this by setting an artifical error after the data has been loaded into state.
    // It should be removed as part of HON-26268: Rework Editing Assembly Requiring Changes Before Save
    setTimeout(() => {
      this.detailComponent.takeoffForm.setErrors({ nochanges: true });
    }, 100);
  }
}
