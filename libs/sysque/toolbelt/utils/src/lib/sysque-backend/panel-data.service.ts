/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { CircuitList, PanelList, ProjectList } from '../../../../feature/src/lib/models/paneldata-info';

@Injectable({
  providedIn: 'root'
})
export class PanelDataService {
  panelDataList: any;
  projName: any;

  getProjectData(): Observable<ProjectList[]> {

    return of([{ project: "project1", id: 1 }, { project: "project2", id: 2 }, { project: "project3", id: 3 }]);
  }

  getPanelData(): Observable<PanelList[]> {
    return of([
      { project: "project1", panel: "panel1", id: 1 },
      { project: "project1", panel: "panel2", id: 2 },
      { project: "project1", panel: "panel3", id: 3 },

      { project: "project2", panel: "panel4", id: 4 },
      { project: "project2", panel: "panel5", id: 5 },

      { project: "project3", panel: "panel6", id: 6 },
      { project: "project3", panel: "panel7", id: 7 }])
  }

  getCircuitData(): Observable<CircuitList[]> {
    return of([
      { project: "project1", panel: "panel1", circuitName: "circuit1", isChecked: false, id: 1 },
      { project: "project1", panel: "panel1", circuitName: "circuit2", isChecked: false, id: 2 },
      { project: "project1", panel: "panel2", circuitName: "circuit3", isChecked: true, id: 3 },
      { project: "project1", panel: "panel2", circuitName: "circuit4", isChecked: true, id: 4 },
      { project: "project1", panel: "panel2", circuitName: "circuit5", isChecked: true, id: 5 },
      { project: "project1", panel: "panel3", circuitName: "circuit6", isChecked: true, id: 6 },
      { project: "project1", panel: "panel3", circuitName: "circuit7", isChecked: true, id: 7 },
      { project: "project1", panel: "panel3", circuitName: "circuit8", isChecked: true, id: 8 },


      { project: "project2", panel: "panel4", circuitName: "circuit9", isChecked: true, id: 9 },
      { project: "project2", panel: "panel4", circuitName: "circuit10", isChecked: false, id: 10 },
      { project: "project2", panel: "panel5", circuitName: "circuit11", isChecked: false, id: 11 },
      { project: "project2", panel: "panel5", circuitName: "circuit12", isChecked: true, id: 12 },
      { project: "project2", panel: "panel5", circuitName: "circuit13", isChecked: true, id: 13 },


      { project: "project3", panel: "panel6", circuitName: "circuit14", isChecked: true, id: 14 },
      { project: "project3", panel: "panel6", circuitName: "circuit15", isChecked: true, id: 15 },
      { project: "project3", panel: "panel6", circuitName: "circuit16", isChecked: false, id: 16 },
      { project: "project3", panel: "panel7", circuitName: "circuit17", isChecked: false, id: 17 },
      { project: "project3", panel: "panel7", circuitName: "circuit18", isChecked: true, id: 18 },
      { project: "project3", panel: "panel7", circuitName: "circuit19", isChecked: true, id: 19 },
      { project: "project3", panel: "panel7", circuitName: "circuit20", isChecked: true, id: 20 },
      { project: "project3", panel: "panel7", circuitName: "circuit21", isChecked: true, id: 21 },
      { project: "project3", panel: "panel7", circuitName: "circuit22", isChecked: false, id: 22 },
      { project: "project3", panel: "panel7", circuitName: "circuit23", isChecked: false, id: 23 },
      { project: "project3", panel: "panel7", circuitName: "circuit24", isChecked: true, id: 24 },
      { project: "project3", panel: "panel7", circuitName: "circuit25", isChecked: true, id: 25 },
      { project: "project3", panel: "panel7", circuitName: "circuit26", isChecked: true, id: 26 },
      { project: "project3", panel: "panel7", circuitName: "circuit27", isChecked: true, id: 27 },

    ])
  }
}
