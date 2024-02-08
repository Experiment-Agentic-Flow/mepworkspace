import { Component } from '@angular/core';
import { Customer } from '../circuit-parameter-container.component';

@Component({
  selector: 'sysque-panel-circuit-filter',
  templateUrl: './panel-circuit-filter.component.html',
  styleUrls: ['./panel-circuit-filter.component.scss'],
})
export class PanelCircuitFilterComponent {

  menuItems: any[] = [
    { label: 'add Label', disabled: false }
  ];

  panels = ['panel1', 'panel2', 'panel3'];
  voltages = ['voltage1', 'voltage2', 'voltage3'];
  phases = ['phase1', 'phase2', 'phase3'];
  customers: Customer[] = [{
    ID: 1,
    CompanyName: 'Super Mart of the West',
    Address: '702 SW 8th Street',
    City: 'Bentonville',
    State: 'Arkansas',
    Zipcode: 72716,
    Phone: '(800) 555-2797',
    Fax: '(800) 555-2171',
  }, {
    ID: 2,
    CompanyName: 'Electronics Depot',
    Address: '2455 Paces Ferry Road NW',
    City: 'Atlanta',
    State: 'Georgia',
    Zipcode: 30339,
    Phone: '(800) 595-3232',
    Fax: '(800) 595-3231',
  }, {
    ID: 3,
    CompanyName: 'K&S Music',
    Address: '1000 Nicllet Mall',
    City: 'Minneapolis',
    State: 'Minnesota',
    Zipcode: 55403,
    Phone: '(612) 304-6073',
    Fax: '(612) 304-6074',
  }];


  onPanelValueChanged(e: any) {
    console.log(e);
  }

  onPhaseValueChanged(e: any) {
    console.log(e);
  }

  onVoltageValueChanged(e: any) {
    console.log(e);
  }

  handleContextMenuItem(item: string) {
    console.log(item);
  }
}
