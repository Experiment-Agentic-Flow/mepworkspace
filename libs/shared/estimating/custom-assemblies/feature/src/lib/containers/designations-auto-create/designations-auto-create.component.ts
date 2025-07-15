import { Component, Input, OnInit} from '@angular/core';
import { DxListModule } from 'devextreme-angular';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { combineLatest, map, Observable } from 'rxjs';
import { CommonModule } from '@angular/common';
import { DesignationsDrawingThumbnailsListComponent } from '../../components/designations-drawing-thumbnails-list/designations-drawing-thumbnails-list.component';


@Component({
    selector: 'mep-designations-auto-create',
    templateUrl: './designations-auto-create.component.html',
    styleUrls: ['./designations-auto-create.component.scss'],
    imports: [
       DxListModule,
       CommonModule,
       DesignationsDrawingThumbnailsListComponent
    ],
    providers: [
        
    ]
})
export class DesignationsAutoCreateComponent implements OnInit {

    drawings: Drawing[] = [];
    drawings$: Observable<Drawing[]>;
    constructor(private drawingsFacade: DrawingsFacade) { 
    }

    ngOnInit() {

      this.drawings$ = combineLatest([
            this.drawingsFacade.currentActiveAndInactiveDrawings$,
            this.drawingsFacade.convertingDrawings$,
        ]).pipe(
            map(([all, converting]) => [
            ...all.filter((d) => d.isDigitalDrawing || (!d.imagePath && !d.pngPath)),
            ...(converting as Drawing[]),
        ])
    );

        this.drawings$.subscribe((drawings) => {
            this.drawings = drawings;
        });
    }
}
