import { Component, OnInit } from '@angular/core';
import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { DrawingsNavigationService } from '../../application-services/drawings-navigation.service';
import { DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';

@Component({
  selector: 'mep-takeoff-options',
  templateUrl: './takeoff-options.component.html',
  styleUrls: ['./takeoff-options.component.scss']
})
export class TakeoffOptionsComponent implements OnInit {

  hideSystems$: Observable<boolean>;

  get showSelectSystems$(): Observable<boolean> {
    return this.drawingsFacade.allDrawings$.pipe(
      map((drawings) => drawings.filter((x) => x.isDigitalDrawing).length > 0)
    );
  }

  constructor(
    private drawingsFacade: DrawingsFacade,
    navService: DrawingsNavigationService,
  ) {
    this.hideSystems$ = navService.hideSystems$;
  }

  ngOnInit() {}

}
