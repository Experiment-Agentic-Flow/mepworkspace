//TODO UI-UX THIS IS NOT USED NOW, WILL BE DELETED UNTIL RELEASE IF NOT USED UNTIL THEN

import { Component } from '@angular/core';
import { Customer } from '../circuit-parameter-container.component';

@Component({
    selector: 'sysque-circuit-filter',
    templateUrl: './circuit-filter.component.html',
    styleUrls: ['./circuit-filter.component.scss'],
})
export class CircuitFilterComponent {

    circuit: string = '';
    menuItems: any[] = [
        { label: 'Add Label', disabled: false },
        { label: 'Remove Label', disabled: this.circuit === '' }
    ];

    circuits = ['circuit1', 'circuit2', 'circuit3'];
    materials = ['material1', 'material2', 'material3'];
    wireSizes = ['wireSize1', 'wireSize2', 'wireSize3'];
    insulations = ['insulation1', 'insulation2', 'insulation3'];
    wireTypes = ['wireType1', 'wireType2', 'wireType3'];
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

    onCircuitValueChanged(e: any) {
        console.log(e);
    }

    onMaterialValueChanged(e: any) {
        console.log(e);
    }

    onWireSizeValueChanged(e: any) {
        console.log(e);
    }

    onInsulationValueChanged(e: any) {
        console.log(e);
    }

    onWireTypeValueChanged(e: any) {
        console.log(e);
    }

    onAddCircuit(e: any) {
        console.log(e);
    }
}
