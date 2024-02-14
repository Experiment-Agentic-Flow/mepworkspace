import { Component } from '@angular/core';

@Component({
    selector: 'sysque-containment-filter',
    templateUrl: './containment-filter.component.html',
    styleUrls: ['./containment-filter.component.scss'],
})
export class ContainmentFilterComponent {

    containments = ['containment1', 'containment2', 'containment3'];
    circuits = ['circuit1', 'circuit2', 'circuit3'];

    onContainmentValueChanged(e: any) {
        console.log(e);
    }

    onCircuitValueChanged(e: any) {
        console.log(e);
    }

    onAddContainment(e: any) {
        console.log(e);
    }
}