import { Component, OnInit, Input, Output, EventEmitter, SimpleChanges, OnChanges } from '@angular/core';
import { EditingUnitRow, UnitVM } from 'apps/twineui/src/app/viewModel/unit';
import { UnitService } from 'libs/twine-persist/src/lib/units/service/units.service';

@Component({
  selector: 'hcworkspace-units-row-expanded',
  templateUrl: './units-row-expanded.component.html',
  styleUrls: ['./units-row-expanded.component.scss']
})
export class UnitsRowExpandedComponent implements OnInit, OnChanges {
  @Input('unit') unit: EditingUnitRow;
  @Input('isDisabled') isDisabled: boolean;

  @Input('unitSystemId') unitSystemId: string

  @Input('unitTypeId') unitTypeId: string

  @Input('noneUnitSystemId') noneUnitSystemId: string;

  @Output() onFieldChanges = new EventEmitter<any>();

  defaultConversionUnits: UnitVM[] = [];
  targetUnits: UnitVM[] = [];
  isTypeLoading: boolean = false;

  constructor(private unitService: UnitService) { }

  ngOnInit() {
    if (!this.unit.sourceValueLogic.value) {
      this.unit.sourceValueLogic.value = '1';
    }
    if (!this.unit.targetValueLogic.value) {
      this.unit.targetValueLogic.value = '1';
    }

    this.unit.sourceValueLogic.validateBlur = () => this.validateSourceValueBlur();
    this.unit.targetValueLogic.validateBlur = () => this.validateTargetValueBlur();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.unitTypeId && changes.unitSystemId) {
      if (changes.unitTypeId.currentValue !== changes.unitTypeId.previousValue) {
        this.loadUnitsByUnitType()
      }
      else if (changes.unitSystemId.currentValue !== changes.unitSystemId.previousValue) {
        this.loadUnitsByUnitSystemAndUnitType()
      }
    }
  }

  validateSourceValueBlur(): boolean {
    if (!this.unit.sourceValueLogic.hasValue) {
      this.unit.sourceValueLogic.setValueDirect('1');
    }

    let sourceValueWithParseFloat = parseFloat(this.unit.sourceValueLogic.value);

    if (this.unit.sourceValueLogic.hasValue && sourceValueWithParseFloat === 0) {
      this.unit.sourceValueLogic.setValueDirect('1');
    }

    return true;
  }

  validateTargetValueBlur(): boolean {
    if (!this.unit.targetValueLogic.hasValue) {
      this.unit.targetValueLogic.setValueDirect('1');
    }

    let targetValueWithParseFloat = parseFloat(this.unit.targetValueLogic.value);

    if (this.unit.targetValueLogic.hasValue && targetValueWithParseFloat === 0) {
      this.unit.targetValueLogic.setValueDirect('1');
    }

    return true;
  }

  loadUnitsByUnitSystemAndUnitType() {
    if (this.targetUnits && this.targetUnits.length > 0 && this.unitSystemId !== this.noneUnitSystemId) {
      this.defaultConversionUnits = this.targetUnits.filter(u => u.id !== this.unit.unit.id && u.unitSystemId !== this.unitSystemId);
    }
    else {
      this.defaultConversionUnits = [];
    }

    if (!this.unit.unit.isDefault && !this.isTypeLoading && (!this.unit.defaultConversionUnitID || this.defaultConversionUnits.length === 0 || !this.defaultConversionUnits.any(unit => unit.id === this.unit.defaultConversionUnitID))) {
      setTimeout(() => {
        this.unit.defaultConversionUnitID = this.defaultConversionUnits.length > 0 ? this.defaultConversionUnits[0].id : undefined;
        this.updateConversionValues();
      }, 0);
    }
  }

  loadUnitsByUnitType() {
    if (this.unitTypeId) {
      this.isTypeLoading = true;
      this.unitService
        .getUnitsByUnitType(this.unitTypeId)
        .subscribe(result => {
          this.isTypeLoading = false;
          this.targetUnits = result.filter(u => u.id !== this.unit.unit.id && !u.isDeleted)
            .sort((u1, u2) => {
              if (u1.isBaseUnit && !u2.isBaseUnit) {
                return -1;
              }

              if (!u1.isBaseUnit && u2.isBaseUnit) {
                return 1;
              }

              if (u1.isDefault && !u2.isDefault) {
                return -1;
              }

              if (!u1.isDefault && u2.isDefault) {
                return 1;
              }

              return u1.unit.toLocaleLowerCase().localeCompare(u2.unit.toLocaleLowerCase());
            })
            .map(dto => {
              const units = new UnitVM();
              units.loadFromDto(dto);
              return units;
            });

          setTimeout(() => {
            if (!this.unit.unit.isDefault && !this.unit.targetUnitID) {
              this.unit.targetUnitID = this.targetUnits.length > 0 ? this.targetUnits[0].id : undefined;
            }

            this.loadUnitsByUnitSystemAndUnitType();
          }, 0)
        });
    }
  }

  updateConversionValues() {
    if (!this.unit.isNewUnit) {
      this.onFieldChanges.emit();
    }
  }

  onSetConversionUnit(conversionUnitId: string) {
    this.unit.defaultConversionUnitID = conversionUnitId;
    this.updateConversionValues();
  }

  onSetTargetUnit(targetUnitId: string) {
    this.unit.targetUnitID = targetUnitId;
    this.updateConversionValues();
  }

  numericWithDecimalOnly(event): boolean {
    let patt = /^([0-9.])$/;
    let result = patt.test(event.key);
    return result;
  }
}
