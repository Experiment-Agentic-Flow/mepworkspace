import { Component, Input, OnInit} from '@angular/core';
import { DxListModule } from 'devextreme-angular';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { combineLatest, map, Observable } from 'rxjs';
import { CommonModule } from '@angular/common';


@Component({
    selector: 'mep-designations-drawing-thumbnails-list',
    templateUrl: './designations-drawing-thumbnails-list.component.html',
    styleUrls: ['./designations-drawing-thumbnails-list.component.scss'],
    imports: [
       DxListModule,
       CommonModule
    ],
    providers: [
        
    ]
})
export class DesignationsDrawingThumbnailsListComponent implements OnInit {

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
