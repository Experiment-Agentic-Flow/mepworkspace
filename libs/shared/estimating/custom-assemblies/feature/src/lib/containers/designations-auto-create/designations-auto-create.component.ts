import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { DxListModule } from 'devextreme-angular';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { combineLatest, map, Observable } from 'rxjs';
import { CommonModule } from '@angular/common';
import { DesignationsDrawingThumbnailsListComponent } from '../../components/designations-drawing-thumbnails-list/designations-drawing-thumbnails-list.component';
import { TranslocoDirective } from '@ngneat/transloco';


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
  @Output() cancelButtonClicked = new EventEmitter<void>();
  
  selectedDrawing: Drawing | null = null;
  createDesignationsButtonDisabled = true;

  onSelectedDrawingChanged(drawing: Drawing | null) {
    this.selectedDrawing = drawing;
  }
    
  onCancelButtonClicked(e){
    this.cancelButtonClicked.emit();
  }
}
