import { EstimatesFacade } from '@hcworkspace/estimates';
import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { DxSelectBoxComponent, DxTagBoxComponent } from 'devextreme-angular';
 
@Component({
  selector: 'mep-system',
  templateUrl: './system.component.html',
  styleUrls: ['./system.component.scss']
})
export class SystemComponent implements OnInit {
  @ViewChild(DxSelectBoxComponent) selectBox: DxSelectBoxComponent
  @ViewChild(DxTagBoxComponent) tagBox: DxTagBoxComponent
  selectedEstimates$ = this.estimateFacade.selectedEstimates$
  newSystemAddVisible: boolean;

  mockSystemOptions: any[] = [
    {
      ID: '1',
      name: 'Acid Waste, Above Ground',
      expanded: true
    },
    {
      ID: '2',
      filterId: '1',
      name: 'Acid Waste, Under Ground'
    },
    {
      ID: '3',
      filterId: '1_2',
      name: 'Chemical Feed'
    },
    {
      ID: '4',
      name: 'Chilled Water, Return',
      expanded: true
    },
    {
      ID: '5',
      filterId: '2',
      name: 'Chilled Water, Supply'
    },
    {
      ID: '6',
      name: 'Compressed Air',
      expanded: true
    },
    {
      ID: '7',
      filterId: '3',
      name: 'Condensate Drain'
    },
    {
      ID: '8',
      name: 'Condenser Water',
      expanded: true
    },
    {
      ID: '9',
      filterId: '1',
      name: 'Grease, Under Ground'
    },
    {
      ID: '10',
      filterId: '1_2',
      name: 'Heating Hot Water, Return'
    },
    {
      ID: '11',
      name: 'Heating Hot Water, Supply',
      expanded: true
    },
    {
      ID: '12',
      filterId: '2',
      name: 'Medical Gas'
    },
    {
      ID: '13',
      name: 'Natural Gas, Above Ground',
      expanded: true
    },
    {
      ID: '14',
      filterId: '3',
      name: 'Natural Gas, Under Ground'
    },
    {
      ID: '15',
      filterId: '3',
      name: 'Potable Water Cold'
    }
    ,
    {
      ID: '16',
      filterId: '3',
      name: 'PPotable Water, Hot'
    },
    {
      ID: '17',
      filterId: '3',
      name: 'Potable Water, Under Ground'
    },
    {
      ID: '18',
      filterId: '3',
      name: 'Refrigeration'
    },
    {
      ID: '19',
      filterId: '3',
      name: 'Sanitary Vent'
    },
    {
      ID: '20',
      filterId: '3',
      name: 'Sanitary Waste, Above Ground'
    },
    {
      ID: '21',
      filterId: '3',
      name: 'Sanitary Waste, Under Ground'
    },
    {
      ID: '22',
      filterId: '3',
      name: 'Steam, Condensate'
    },
    {
      ID: '23',
      filterId: '3',
      name: 'Steam, High Pressure'
    },
    {
      ID: '24',
      filterId: '3',
      name: 'Steam, Low Pressure'
    }
    ,
    {
      ID: '25',
      filterId: '3',
      name: 'Steam, Medium Pressure'
    },
    {
      ID: '26',
      filterId: '3',
      name: 'SStorm, Above Ground'
    },
    {
      ID: '27',
      filterId: '3',
      name: 'Storm, Under Ground'
    },
    {
      ID: '28',
      filterId: '3',
      name: 'Water Main, Under Ground'
    }
  ];

  mockFilterOptions: any[] = [
    {
      ID: '1',
      name: 'System',
      expanded: true
    },
    {
      ID: '1_1',
      filterId: '1',
      name: 'Chilled Water Supply'
    },
    {
      ID: '1_2',
      filterId: '1_2',
      name: 'Fire Alarm'
    },
    {
      ID: '2',
      name: 'Users',
      expanded: true
    },
    {
      ID: '2_1',
      filterId: '2',
      name: 'William Thomas'
    },
    {
      ID: '3',
      name: 'Type',
      expanded: true
    },
    {
      ID: '3_1',
      filterId: '3',
      name: 'Non Takeoff'
    }

  ];

  mockMaterialOptions: any[] = [
    {
      ID: '1',
      name: 'Copper',
      expanded: true
    },
    {
      ID: '2',
      filterId: '1',
      name: 'Carbon Steel'
    }
  ];

  constructor(private router: Router, private estimateFacade: EstimatesFacade) { 
    this.selectedEstimates$.subscribe(estimateSelected=>{});
  }

  ngOnInit() {
  }
  onCustomSystemCreating(e) {
    this.selectBox.displayExpr = e.value;
  }

  //devnote: Tag Box
  //https://js.devexpress.com/Demos/WidgetsGallery/Demo/TagBox/Overview/Angular/Light/
  onCustomMaterialCreating(e) {
    const newValue = e.text;
    this.mockMaterialOptions.unshift(newValue);
    e.customItem = newValue;
  }

  naviagateTakeoff() {
    this.router.navigate(['takeoff']);
  }

}
