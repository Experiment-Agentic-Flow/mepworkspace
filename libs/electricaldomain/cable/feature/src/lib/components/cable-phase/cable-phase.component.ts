import { Component, OnInit } from "@angular/core";
import { CableEntity, CableFacade, setPhase } from "@hcworkspace/electricaldomain/cable/data-access";
import { Store } from "@ngrx/store";
import { Phase, SelectionOption, SelectionOptions } from "libs/electricaldomain/common/data-access/src/lib/common.models";

@Component({
    selector: 'mep-cable-phase',
    templateUrl: './cable-phase.component.html',
    styleUrls: ['./cable-phase.component.scss', '../cable/cable.component.scss']
})
export class CablePhaseComponent implements OnInit {


    constructor(private cableFacade: CableFacade, public store: Store<CableEntity>) {
        this.initialize();
    }

    phase: Phase | undefined;
    phaseOptions: SelectionOptions<Phase> | undefined;

    ngOnInit(): void {
    }

    initialize(): void {
        this.cableFacade.fetchedCable$.pipe().subscribe((cable => {
            //console.log('%cIn fetchedCable$.pipe() in mep-cable-phase', 'background: black; color: LightGreen');

            if (cable !== null && cable != undefined) {
                this.phase = cable.phase;
            }
        }))

        this.cableFacade.fetchedPhaseOptions$.pipe().subscribe((options => {
            //console.log('%cIn fetchedPhaseOptions$.pipe() in mep-cable-phase', 'background: black; color: LightGreen');

            if (options !== null && options != undefined) {
                this.phaseOptions = options;
            }
        }))
    }

    // The Phase Select Title, acts as a Tooltip.
    phaseSelectTitle(): string {
        var selectedPhaseOption = this.getSelectedPhaseOption();

        return selectedPhaseOption !== undefined ? selectedPhaseOption!.displayValue! : "";
    }

    getSelectedPhaseOption(): SelectionOption<Phase> | undefined {
        return this.phaseOptions!.availableOptions.find(option => option.value === this.phase);
    }

    onUpdatePhase(): void {
        console.log("Entered the \"onUpdatePhase\" function");
        console.log("Called the \"setPhase\" action");
        this.store.dispatch(setPhase({ phase: this.phase! }));
    }

    getOptions(isAvailable: boolean): SelectionOption<Phase>[] | undefined {
        return this.phaseOptions?.availableOptions.filter(p => p.available === isAvailable);
    }
}