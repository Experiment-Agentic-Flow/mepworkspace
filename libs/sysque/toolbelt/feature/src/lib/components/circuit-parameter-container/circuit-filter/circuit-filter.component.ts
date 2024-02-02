import { Component } from '@angular/core';

@Component({
    selector: 'sysque-circuit-filter',
    templateUrl: './circuit-filter.component.html',
    styleUrls: ['./circuit-filter.component.scss'],
})
export class CircuitFilterComponent {

    circuits = ['circuit1', 'circuit2', 'circuit3'];
    materials = ['material1', 'material2', 'material3'];
    wireSizes = ['wireSize1', 'wireSize2', 'wireSize3'];
    insulations = ['insulation1', 'insulation2', 'insulation3'];
    wireTypes = ['wireType1', 'wireType2', 'wireType3'];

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
}
