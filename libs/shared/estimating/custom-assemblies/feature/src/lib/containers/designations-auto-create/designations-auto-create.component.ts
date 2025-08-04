import { Component, EventEmitter, Output} from '@angular/core';
import { DxListModule } from 'devextreme-angular';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { CommonModule } from '@angular/common';
import { DesignationsDrawingThumbnailsListComponent } from '../../components/designations-drawing-thumbnails-list/designations-drawing-thumbnails-list.component';
import { AiDesignationsFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { TranslocoDirective } from '@jsverse/transloco';
import { SharedEstimatingGraphicalTakeoffFeatureModule } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { of } from 'rxjs';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { SelectionRectangleService } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';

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
  
  //this may need to be implemented once the lasso is working.
  //If not can be removed from here and the html
  readonly activeAnnotations$ = of([]);
  readonly showPreviewPanel = this.aiDesignationsFacade.showAISchedulesPreviewPanel;
  readonly selectedDrawing = this.aiDesignationsFacade.aiSelectedDrawing;

  userId: string = null;
  userName: string = null;
  defaultUserSettings = {
    userId: this.authenticateApi.userId(),
    userName: this.authenticateApi.userName(),
  }

  createDesignationsButtonDisabled = true;

  constructor(
    private aiDesignationsFacade: AiDesignationsFacade,
    private authenticateApi: AuthenticateApi,
    private sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi,
  ) { }

  onSelectedDrawingChanged(drawing: Drawing | null) {
    this.aiDesignationsFacade.aiDrawingSelected(drawing);
    this.sharedGraphicalTakeoffApi.cancelSelectionRectangle();
  }

  onCancelButtonClicked(e){
    this.cancelButtonClicked.emit();
  }

  onImportMockDataButtonClicked(e: Event) {
    this.aiDesignationsFacade.onDrawingThumbnailSelected(this.selectedDrawing()?.id);   
  }

  onCloseSchedulesPanel() {    
    this.aiDesignationsFacade.onShowHideAISChedulesPreviewPanelClicked();
  }
}
