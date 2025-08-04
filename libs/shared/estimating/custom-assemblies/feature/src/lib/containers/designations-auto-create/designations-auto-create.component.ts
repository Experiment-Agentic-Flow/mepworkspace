import { Component, EventEmitter, Output} from '@angular/core';
import { DxListModule } from 'devextreme-angular';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { CommonModule } from '@angular/common';
import { DesignationsDrawingThumbnailsListComponent } from '../../components/designations-drawing-thumbnails-list/designations-drawing-thumbnails-list.component';
import { TranslocoDirective } from '@jsverse/transloco';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { SharedEstimatingGraphicalTakeoffFeatureModule } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';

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
  
  readonly showPreviewPanel = this.assembliesFacade.showAISchedulesPreviewPanel;

  constructor(private assembliesFacade: AssembliesFacade) {
  }
  
  selectedDrawing: Drawing | null = null;
  createDesignationsButtonDisabled = true;

  onSelectedDrawingChanged(drawing: Drawing | null) {
    this.selectedDrawing = drawing;
  }

  onCancelButtonClicked(e){
    this.cancelButtonClicked.emit();
  }

  onImportMockDataButtonClicked(e: Event) {
    this.assembliesFacade.onDrawingThumbnailSelected(this.selectedDrawing?.id);   
  }

  onCloseSchedulesPanel() {    
    this.assembliesFacade.onShowHideAISChedulesPreviewPanelClicked();
  }
}
