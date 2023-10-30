/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { CircuitList, PanelList, ProjectList } from '../../../feature/src/lib/models/paneldata-info';

@Injectable({
  providedIn: 'root'
})
export class PanelDataService {
  paneldataList: any;
  projName: any;

  getprojectdata(): Observable<ProjectList[]> {

    return of([{ project: "project1", id: 1 }, { project: "project2", id: 2 }, { project: "project3", id: 3 }]);
  }

  getpaneldata(): Observable<PanelList[]> {
    debugger; 
    return of([
      { project: "project1", panel: "panel1", id: 1 },
      { project: "project1", panel: "panel2", id: 2 },
      { project: "project1", panel: "panel3", id: 3 },

      { project: "project2", panel: "panel4", id: 4 },
      { project: "project2", panel: "panel5", id: 5 },

      { project: "project3", panel: "panel6", id: 6 },
      { project: "project3", panel: "panel7", id: 7 }])
  }

  getcircuitdata(): Observable<CircuitList[]> {
    return of([
      { project: "project1", panel: "panel1", circuitName: "circuit1", ischecked: false, id: 1 },
      { project: "project1", panel: "panel1", circuitName: "circuit2", ischecked: false, id: 2 },
      { project: "project1", panel: "panel2", circuitName: "circuit3", ischecked: true, id: 3 },
      { project: "project1", panel: "panel2", circuitName: "circuit4", ischecked: true, id: 4 },
      { project: "project1", panel: "panel2", circuitName: "circuit5", ischecked: true, id: 5 },
      { project: "project1", panel: "panel3", circuitName: "circuit6", ischecked: true, id: 6 },
      { project: "project1", panel: "panel3", circuitName: "circuit7", ischecked: true, id: 7 },
      { project: "project1", panel: "panel3", circuitName: "circuit8", ischecked: true, id: 8 },


      { project: "project2", panel: "panel4", circuitName: "circuit9", ischecked: true, id: 9 },
      { project: "project2", panel: "panel4", circuitName: "circuit10", ischecked: false, id: 10 },
      { project: "project2", panel: "panel5", circuitName: "circuit11", ischecked: false, id: 11 },
      { project: "project2", panel: "panel5", circuitName: "circuit12", ischecked: true, id: 12 },
      { project: "project2", panel: "panel5", circuitName: "circuit13", ischecked: true, id: 13 },


      { project: "project3", panel: "panel6", circuitName: "circuit14", ischecked: true, id: 14 },
      { project: "project3", panel: "panel6", circuitName: "circuit15", ischecked: true, id: 15 },
      { project: "project3", panel: "panel6", circuitName: "circuit16", ischecked: false, id: 16 },
      { project: "project3", panel: "panel7", circuitName: "circuit17", ischecked: false, id: 17 },
      { project: "project3", panel: "panel7", circuitName: "circuit18", ischecked: true, id: 18 },
      { project: "project3", panel: "panel7", circuitName: "circuit19", ischecked: true, id: 19 },
      { project: "project3", panel: "panel7", circuitName: "circuit20", ischecked: true, id: 20 },
      { project: "project3", panel: "panel7", circuitName: "circuit21", ischecked: true, id: 21 },
      { project: "project3", panel: "panel7", circuitName: "circuit22", ischecked: false, id: 22 },
      { project: "project3", panel: "panel7", circuitName: "circuit23", ischecked: false, id: 23 },
      { project: "project3", panel: "panel7", circuitName: "circuit24", ischecked: true, id: 24 },
      { project: "project3", panel: "panel7", circuitName: "circuit25", ischecked: true, id: 25 },
      { project: "project3", panel: "panel7", circuitName: "circuit26", ischecked: true, id: 26 },
      { project: "project3", panel: "panel7", circuitName: "circuit27", ischecked: true, id: 27 },

    ])
  }
}
