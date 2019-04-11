// TODO: Phase out in future
import { Component } from "@angular/core"
import { Location } from "@angular/common";
import { Key } from "wijmo/wijmo"
import { SimpleEstimateLoader } from "./spreadsheet/services/EstimateLoader";
import { Estimate } from "./spreadsheet/data/Estimate";

@Component({
    selector: "estimates-header",
    templateUrl: "./EstimatesHeaderComponent.html",
    styleUrls: [
        './EstimatesHeaderComponent.css'
    ]
})
export class EstimatesHeaderComponent {
    constructor(
        private readonly _estimateLoader: SimpleEstimateLoader,
        private readonly _location: Location) {

        this._estimateLoader.estimate$.subscribe(estimate => {
            this._estimate = estimate;
            if (estimate) {
                this._oldName = this.name;
            }
        });
    }

    private _estimate: Estimate | undefined;

    get loaded(): boolean {
        return this._estimate != undefined;
    }

    private _oldName: string;
    private _name: string;

    get name(): string {
        if (this.loaded)
            return Object.throwIfUndefined(this._estimate).name;

        return this.nomenclature.estimates;
    };

    set name(value: string) {
        this._name = value;
        if (this.canEdit) {
            const elem = document.getElementById("title") as HTMLInputElement;
            if (elem)
                elem.size = Math.max(10, this._name.length);
        }
    }

    get canEdit(): boolean {
        return this.loaded && !this._estimateLoader.readOnly;
    }

    onBlur() {
        if (!this.popping)
            this.save();
        else
            this.popping = false;
    }

    onKeyUp(event: KeyboardEvent) {
        switch (event.keyCode) {
        case Key.Escape:
            // Restore
            this.name = this._oldName;
            break;
        case Key.Enter:
            this.title.blur();
            break;
        }
    }

    private get title(): HTMLElement {
        return Object.throwIfUndefined(document.getElementById("title"));
    }

    // Is warning being displayed?
    private popping = false;

    private save() {
        if (this._name === this._oldName)
            return;

        if (!this._name) {
            this.popping = true;
            alert(this.nomenclature.estimateNameRequired);
            this.title.focus();
            return;
        }

        try {
            this._estimateLoader.saveEstimateField("Name", this._name);
        } catch (ex) {
            // TODO: Error handling
            throw ex;
        }
    }

    nomenclature = {
        estimateNameRequired: "Estimate name is required.",
        estimates: "Available Estimates"
    }
}
