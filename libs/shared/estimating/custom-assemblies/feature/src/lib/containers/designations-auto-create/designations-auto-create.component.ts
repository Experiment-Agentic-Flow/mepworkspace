import { Component, EventEmitter, Output} from '@angular/core';
import { DxListModule } from 'devextreme-angular';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { CommonModule } from '@angular/common';
import { DesignationsDrawingThumbnailsListComponent } from '../../components/designations-drawing-thumbnails-list/designations-drawing-thumbnails-list.component';
import { TranslocoDirective } from '@ngneat/transloco';
import { AiDesignationsFacade, AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { SharedEstimatingGraphicalTakeoffFeatureModule } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { AiDesignationsEffects } from 'libs/shared/estimating/custom-assemblies/data-access/src/lib/+state/ai-designations/ai-designations.effects';

@Component({
    selector: 'mep-designations-auto-create',
    templateUrl: './designations-auto-create.component.html',
    styleUrls: ['./designations-auto-create.component.scss'],
    imports: [
       DxListModule,
       CommonModule,
       DesignationsDrawingThumbnailsListComponent,
       TranslocoDirective,
       SharedEstimatingGraphicalTakeoffFeatureModule
    ],
    providers: [
        
    ]
})
export class DesignationsAutoCreateComponent {

  @Output() cancelButtonClicked = new EventEmitter<void>();
  
  readonly showPreviewPanel = this.aiDesignationsFacade.showAISchedulesPreviewPanel;

  constructor(private aiDesignationsFacade: AiDesignationsFacade) {
  }
  
  selectedDrawing: Drawing | null = null;

  onSelectedDrawingChanged(drawing: Drawing | null) {
    this.selectedDrawing = drawing;
  }

  onCancelButtonClicked(e){
    this.cancelButtonClicked.emit();
  }

  onImportMockDataButtonClicked(e: Event) {
    this.aiDesignationsFacade.onDrawingThumbnailSelected(this.selectedDrawing?.id);   
  }

  onCloseSchedulesPanel() {    
    this.aiDesignationsFacade.onShowHideAISChedulesPreviewPanelClicked();
  }


}
