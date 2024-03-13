//TODO UI-UX THIS IS NOT USED NOW, WILL BE DELETED UNTIL RELEASE IF NOT USED UNTIL THEN

import { Component } from '@angular/core';
import { ContainmentsInfo } from '../../../models/containtment-info';

@Component({
    selector: 'sysque-containment-filter',
    templateUrl: './containment-filter.component.html',
    styleUrls: ['./containment-filter.component.scss'],
})
export class ContainmentFilterComponent {
    containments = ['containment1', 'containment2', 'containment3'];
    circuits = ['circuit1', 'circuit2', 'circuit3'];
    circuitName: string = '';
    containmentName: string = '';
    containmentTxtFrom: string = '';
    containmentTxtTo: string = '';
    isDisabled: boolean = true;
    containmentList: ContainmentsInfo[] = [
        { containmentFrom: '1', containmentTo: '4', circuitName: 'circuit1' },
        { containmentFrom: '2', containmentTo: '5', circuitName: 'circuit1' },
        { containmentFrom: '3', containmentTo: '6', circuitName: 'circuit3' },
        { containmentFrom: '5', containmentTo: '7', circuitName: 'circuit4' },
    ];
    onContainmentValueChanged(e: any) {
        this.containmentName = e.value;
    }

    onCircuitValueChanged(e: any) {
        this.circuitName = e.value;
    }

    onAddContainment(e: any) {
        console.log(e);
    }

    onFocusFromOutEvent(e: any) {
        this.containmentTxtFrom = e.target.value;
    }
    onFocusToOutEvent(e: any) {
        this.containmentTxtTo = e.target.value;
    }
    saveContainment(e: any) {
        this.containmentList.push({
            containmentFrom: this.containmentTxtFrom,
            containmentTo: this.containmentTxtTo,
            circuitName: this.circuitName,
        });
    }
}
