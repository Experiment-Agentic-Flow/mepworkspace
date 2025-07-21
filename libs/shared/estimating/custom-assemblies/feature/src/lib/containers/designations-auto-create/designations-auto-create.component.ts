import { Component, Input, OnInit, Output} from '@angular/core';
import { DxListModule } from 'devextreme-angular';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { combineLatest, map, Observable } from 'rxjs';
import { CommonModule } from '@angular/common';
import { DesignationsDrawingThumbnailsListComponent } from '../../components/designations-drawing-thumbnails-list/designations-drawing-thumbnails-list.component';
import { TranslocoDirective } from '@ngneat/transloco';
import { EventEmitter } from 'stream';


@Component({
    selector: 'mep-designations-auto-create',
    templateUrl: './designations-auto-create.component.html',
    styleUrls: ['./designations-auto-create.component.scss'],
    imports: [
       DxListModule,
       CommonModule,
       DesignationsDrawingThumbnailsListComponent,
       TranslocoDirective,
    ],
    providers: [
        
    ]
})
export class DesignationsAutoCreateComponent {
  
  selectedDrawing: Drawing | null = null;

  onSelectedDrawingChanged(drawing: Drawing | null) {
    this.selectedDrawing = drawing;
  }

  onCancelButtonClicked(e){

  }
}
