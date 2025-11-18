import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild } from "@angular/core"
import { WjInputDate, WjInputDateTime, WjInputTime, WjInputModule } from '@mescius/wijmo.angular2.input';
import { DateTimeFormats } from '@hcworkspace/ecui/utils-common';
import { NgIf, NgClass } from "@angular/common";

// extracted this code from ProjectSettingsComponent 

@Component({
    selector: "datetime-input",
    templateUrl: "./datetime-input.component.html",
    styleUrls: [
        "./datetime-input.component.css"
    ],
    imports: [NgIf, WjInputModule, NgClass]
})
export class DateTimeInputComponent implements OnInit, OnChanges {
    @ViewChild('wjInputDate') wjInputDate: WjInputDate;
    @ViewChild('wjInputDateTime') wjInputDateTime: WjInputDateTime;
    @ViewChild('wjInputTime') wjInputTime: WjInputTime;

    @Input() id = "";
    @Input() dateTimeValue: Date;
    @Input() showDate = true;
    @Input() showTime = false;
    @Input() showShort = false;
    @Input() isCssMedium = false;
    @Input() dateTimeValidator: (date: Date) => boolean;
    @Output() dateTimeValueChanged = new EventEmitter<Date>();

    wijmoFormat: string = "";
    dateTimeValueInitialISO = "";
    dateTimeValueInOut: Date;  // have separate from dateTimeValue because of the [( )] operator, which is tricky to use right

    constructor(
        public readonly dateTimeFormats: DateTimeFormats) {
        this.wijmoFormat = dateTimeFormats.wijmoDateControlFormat;
    }

    ngOnChanges(changes: SimpleChanges) {
        if (changes.dateTimeValue) {
            this.dateTimeValue = changes.dateTimeValue.currentValue as Date;
            this.dateTimeValueInitialISO = this.dateTimeValue ? this.dateTimeValue.toISOString() : undefined;
            this.dateTimeValueInOut = this.dateTimeValue;
        } 
    }

    ngOnInit() {
        if (this.showDate && this.showTime) {
            this.wijmoFormat = this.showShort ? this.dateTimeFormats.wijmoDateAndTimeControlFormatShort : this.dateTimeFormats.wijmoDateAndTimeControlFormat;
        } else if ( ! this.showDate && this.showTime) {
            this.wijmoFormat = this.showShort ? this.dateTimeFormats.wijmoTimeControlFormatShort : this.dateTimeFormats.wijmoTimeControlFormat;
        } else {
            // you can't have neither
            this.showDate = true;
            this.wijmoFormat = this.showShort ? this.dateTimeFormats.wijmoDateControlFormatShort : this.dateTimeFormats.wijmoDateControlFormat;
        }

        this.dateTimeValueInitialISO = this.dateTimeValue ? this.dateTimeValue.toISOString() : undefined;
    }

    valueChanged() {
        let newDateTimeISO = this.dateTimeValueInOut ? this.dateTimeValueInOut.toISOString() : "";
        if (newDateTimeISO != (this.dateTimeValueInitialISO ?? "")) {
            this.dateTimeValueInitialISO = newDateTimeISO;
            this.dateTimeValue = this.dateTimeValueInOut;
            this.dateTimeValueChanged.emit(this.dateTimeValue);
        }
    }
}
