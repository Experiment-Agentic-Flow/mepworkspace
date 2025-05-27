import { EventEmitter} from "@angular/core";
import { TranslocoService } from '@ngneat/transloco';
import { EstimateInfoSectionClient, EstimateInfoSectionEstimate } from '@hcworkspace/ecui/shared/estimates/data-access';
import { UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { TextInputLogicMode } from "@hcworkspace/ecui/ui-common";
import { DataTypeUtils, FieldPath, FieldUtils, TextInputRules } from "@hcworkspace/ecui/utils-common";
import { Estimate, EstInfo } from "../../../data/Estimate";
import { DataEntryInfo, DataEntryLogic } from "@hcworkspace/ecui/shared/components";
import { DataEntryMode, DataType, ValueToText } from "@hcworkspace/ecui/utils-common-model";

interface DataEntryCell {
    dataEntryMode: DataEntryMode;
    fieldName: string;
    labelTranslocoKey: string;
    dataType: DataType;
    format?: string;
    valueToTextMap?: ValueToText[];
    bootstrapCol?: number;
    textInputLogicMode?: TextInputLogicMode, 
    minTextLength?: number, 
    maxTextLength?: number,
    minNumericValue?: number
    maxNumericValue?: number
}

interface DataEntryRow {
    dataEntryCells: DataEntryCell[];
}

export class EstimateInfoData  {
    estimateDataEntryRows: DataEntryRow[] = [];
    clientDataEntryRows: DataEntryRow[] = [];
    estimateTypeValueToTextMap: ValueToText[];
    estimateStatusValueToTextMap: ValueToText[];
    bidStatusValueToTextMap: ValueToText[];

    private estimateStatusIds = [
        "approved",
        "cancelled",
        "draft",
        "pending",
        "submitted",
        "workInProgress",
    ];
    private estimateTypeIds = [
        "commercial",
        "government",
        "industrial",
        "other",
        "residential",
    ];
    private bidStatusIds = [
        "cancelled",
        "lost",
        "submitted",
        "won",
    ];   


    constructor(
        public translation: TranslocoService,
        public estimate: Estimate,
        public updated: EventEmitter<{fieldName: string, oldValue: any}>) {
        let translocoPrefix = "fieldDisplayNames.estimateInfo.dropLists";

        this.estimateTypeValueToTextMap = this.estimateTypeIds.map((id) => new ValueToText(id, this.translation.translate(translocoPrefix+".estimateType."+id)));
        this.estimateStatusValueToTextMap = this.estimateStatusIds.map((id) => new ValueToText(id, this.translation.translate(translocoPrefix+".estimateStatus."+id)));
        this.bidStatusValueToTextMap = this.bidStatusIds.map((id) => new ValueToText(id, this.translation.translate(translocoPrefix+".bidStatus."+id)));

        this.estimateDataEntryRows = this.createRowsForEstimateTab();
        this.clientDataEntryRows = this.createRowsForClientTab();
    }

    public units: UnitWithCode[] = [];
    public allDataEntryLogics: DataEntryLogic[] = [];
    public estimateDataEntryLogicRows: DataEntryLogic[][];
    public clientDataEntryLogicRows: DataEntryLogic[][];
    private booleanComboBoxEntries = [{ id: false.toString(), name: "" }, { id: true.toString(), name: "" }];

    createRowsForEstimateTab(): DataEntryRow[] {
        const sectionPathPrefix = FieldPath.nameof<EstInfo>("sections") + ".estimate.";
        const translocoPrefix = "estimate.";
    
        const estimateDataEntryRows: DataEntryRow[] = [
            { dataEntryCells: 
                [
                    {
                    labelTranslocoKey: translocoPrefix + FieldPath.nameof<EstimateInfoSectionEstimate>("projectSize"),
                    fieldName: sectionPathPrefix + FieldPath.nameof<EstimateInfoSectionEstimate>("projectSize"),
                    dataType: DataType.Number,
                    format: 'V8',
                    dataEntryMode: DataEntryMode.TextInput
                    },
                    {
                    labelTranslocoKey: translocoPrefix + FieldPath.nameof<EstimateInfoSectionEstimate>("projectUnit"),
                    fieldName: sectionPathPrefix + FieldPath.nameof<EstimateInfoSectionEstimate>("projectUnit"),
                    dataType: DataType.String,
                    dataEntryMode: DataEntryMode.UnitAutoComplete,
                    minTextLength: 0, 
                    maxTextLength: 15
                    }
                ],
            },
            { dataEntryCells:
                [
                    {
                    labelTranslocoKey: translocoPrefix + FieldPath.nameof<EstimateInfoSectionEstimate>("projectCode"),
                    fieldName: sectionPathPrefix + FieldPath.nameof<EstimateInfoSectionEstimate>("projectCode"),
                    dataType: DataType.String,
                    dataEntryMode: DataEntryMode.TextInput
                    },
                    {
                    labelTranslocoKey: translocoPrefix + FieldPath.nameof<EstimateInfoSectionEstimate>("projectDuration"),
                    fieldName: sectionPathPrefix + FieldPath.nameof<EstimateInfoSectionEstimate>("projectDuration"),
                    dataType: DataType.String,
                    dataEntryMode: DataEntryMode.TextInput
                    },
                ],
            },   
            { dataEntryCells:
                [
                    {
                    labelTranslocoKey: translocoPrefix + FieldPath.nameof<EstimateInfoSectionEstimate>("estimator"),
                    fieldName: sectionPathPrefix + FieldPath.nameof<EstimateInfoSectionEstimate>("estimator"),
                    dataType: DataType.String,
                    dataEntryMode: DataEntryMode.TextInput
                    },
                ],
            },              
            { dataEntryCells:
                [
                    {
                    labelTranslocoKey: translocoPrefix + FieldPath.nameof<EstimateInfoSectionEstimate>("estimateType"),
                    fieldName: sectionPathPrefix + FieldPath.nameof<EstimateInfoSectionEstimate>("estimateType"),
                    dataType: DataType.String,
                    dataEntryMode: DataEntryMode.ComboBox,
                    valueToTextMap: this.estimateTypeValueToTextMap
                    },
                    {
                    labelTranslocoKey: translocoPrefix + FieldPath.nameof<EstimateInfoSectionEstimate>("estimateStatus"),
                    fieldName: sectionPathPrefix + FieldPath.nameof<EstimateInfoSectionEstimate>("estimateStatus"),
                    dataType: DataType.String,
                    dataEntryMode: DataEntryMode.ComboBox,
                    valueToTextMap: this.estimateStatusValueToTextMap
                    }
                ],
            },
            { dataEntryCells:
                [
                    {
                    labelTranslocoKey: translocoPrefix + FieldPath.nameof<EstimateInfoSectionEstimate>("startDate"),
                    fieldName: sectionPathPrefix + FieldPath.nameof<EstimateInfoSectionEstimate>("startDate"),
                    dataType: DataType.String,
                    format: 'D',
                    dataEntryMode: DataEntryMode.DateTimePicker,
                    },
                ],
            },
            { dataEntryCells:
                [
                    {
                    labelTranslocoKey: translocoPrefix + FieldPath.nameof<EstimateInfoSectionEstimate>("bidStatus"),
                    fieldName: sectionPathPrefix + FieldPath.nameof<EstimateInfoSectionEstimate>("bidStatus"),
                    dataType: DataType.String,
                    dataEntryMode: DataEntryMode.ComboBox,
                    valueToTextMap: this.bidStatusValueToTextMap
                    },
                    {
                    labelTranslocoKey: "",
                    fieldName: "",
                    dataType: DataType.String,
                    dataEntryMode: DataEntryMode.None,
                    },
                ]
            },    
            { dataEntryCells:
                [
                    {
                    labelTranslocoKey: translocoPrefix + FieldPath.nameof<EstimateInfoSectionEstimate>("bidDueDate"),
                    fieldName: sectionPathPrefix + FieldPath.nameof<EstimateInfoSectionEstimate>("bidDueDate"),
                    dataType: DataType.String,
                    format: 'D:T',
                    dataEntryMode: DataEntryMode.DateTimePicker,
                    },
                ],
            },
        ];
        return estimateDataEntryRows;
    }

    createRowsForClientTab(): DataEntryRow[] { 
        const sectionPathPrefix = FieldPath.nameof<EstInfo>("sections") + ".client.";
        const translocoPrefix = "client.";

        // this is just a simple set of text inputs, one per row, nothing tricky
        const clientFieldNames = [
            FieldPath.nameof<EstimateInfoSectionClient>("name"),
            FieldPath.nameof<EstimateInfoSectionClient>("contact"),
            FieldPath.nameof<EstimateInfoSectionClient>("address1"),
            FieldPath.nameof<EstimateInfoSectionClient>("address2"),
            FieldPath.nameof<EstimateInfoSectionClient>("city"),
            FieldPath.nameof<EstimateInfoSectionClient>("stateOrProvince"),
            FieldPath.nameof<EstimateInfoSectionClient>("postalCode"),
            FieldPath.nameof<EstimateInfoSectionClient>("country"),
            FieldPath.nameof<EstimateInfoSectionClient>("phoneNumber"),
            FieldPath.nameof<EstimateInfoSectionClient>("emailAddress"),
            FieldPath.nameof<EstimateInfoSectionClient>("websiteAddress"),
            FieldPath.nameof<EstimateInfoSectionClient>("faxNumber"),
        ];
        const clientDataEntryRows: DataEntryRow[] = clientFieldNames.map((fieldName) => {
            const cell: DataEntryCell = {
                labelTranslocoKey: translocoPrefix + fieldName,
                fieldName: sectionPathPrefix + fieldName,
                dataType: DataType.String,
                dataEntryMode: DataEntryMode.TextInput
            };
            
            return {dataEntryCells: [cell] };
        });
    
    return clientDataEntryRows;
    }


    cellValueChanged = (id: string, fieldName: string, dataType: DataType, newValue: any) => {
        const oldValue = FieldUtils.getFieldValue(this.estimate.info, fieldName) ?? DataTypeUtils.defaultValueFromDataType(dataType);
        const applyChange = oldValue !== newValue;

        if (applyChange) {
            FieldUtils.setFieldValue(this.estimate.info, fieldName, newValue);        
            const data = { fieldName: fieldName, oldValue: oldValue };
            this.updated.emit(data);        
        }
    };

    buildTabs(units: UnitWithCode[]) {
        this.units = units;
        this.estimateDataEntryLogicRows = [];
        this.estimateDataEntryLogicRows[0] = [];
        this.buildRows(this.estimateDataEntryRows, this.estimateDataEntryLogicRows);

        this.clientDataEntryLogicRows = [];
        this.clientDataEntryLogicRows[0] = [];
        this.buildRows(this.clientDataEntryRows, this.clientDataEntryLogicRows);
    }

    buildRows(infos: DataEntryRow[], rows: DataEntryLogic[][]) {
        infos.forEach((row, index) => {
            rows[index] = [];
            row.dataEntryCells.forEach((cell) => {
                const fieldDisplayName = this.translation.translate("fieldDisplayNames.estimateInfo.tabs." + cell.labelTranslocoKey);
                const entry = new DataEntryInfo(
                    cell.dataEntryMode,
                    cell.fieldName,
                    cell.dataType,
                    fieldDisplayName,
                    "100%",
                    cell.dataType === DataType.Number ? "right" : "left",
                    cell.format,
                    cell.minTextLength || cell.maxTextLength ? new TextInputRules(cell.minTextLength, cell.maxTextLength) : undefined,
                    false,
                    cell.valueToTextMap
                );
                
                const value = FieldUtils.getFieldValue(this.estimate.info, cell.fieldName) ?? DataTypeUtils.defaultValueFromDataType(cell.dataType);
                const elementId = "estinfo-id:" + cell.fieldName;

                const logic = new DataEntryLogic(elementId, value, entry, this.cellValueChanged);

                logic.bootstrapCol = cell.bootstrapCol;

                if (entry.dataType == DataType.Boolean) {
                    if (entry.dataEntryMode === DataEntryMode.ComboBox) {
                        logic.setUpBooleanFieldComboBox(this.booleanComboBoxEntries);

                        if (value === true) {
                            logic.comboBoxSelectedId = true.toString();
                        } else {
                            logic.comboBoxSelectedId = false.toString();
                        }
                    }
                } else if (entry.dataEntryMode === DataEntryMode.UnitAutoComplete) {
                    logic.setUpUnits(this.units);
                } else if (entry.dataEntryMode === DataEntryMode.DateTimePicker) {
                    logic.dateTimeShowShort = true;
                    logic.dateTimeShowDate = cell.format ? cell.format.includes("D") : false;
                    logic.dateTimeShowTime = cell.format ? cell.format?.includes("T") : false;
                } else if (entry.dataEntryMode === DataEntryMode.ComboBox) {
                    if (entry.valueToTextMap) {
                        const comboBoxEntries: { id: string, name: string }[] = [];
                        entry.valueToTextMap.forEach((vttm) => {
                            const id = vttm.value? vttm.value.toString() : "";
                            comboBoxEntries.push({ id: id, name: vttm.text});
                        });

                        logic.comboBoxSource = comboBoxEntries;
                        logic.comboBoxSelectedId = value;
                    }
                }

                if (entry.nonEditable) 
                    logic.disabled = true;
                
                if (logic.textInputLogic)
                    logic.textInputLogic.completeEditAfterMillisecondDelay = 750;

                this.allDataEntryLogics.push(logic); 
                rows[index].push(logic)
            });
        });
    }

    languageChanged() {
        this.allDataEntryLogics.forEach((logic) => {
            if (logic.textInputLogic) {
                logic.textInputLogic.localeChanged();
            }
        });        

        this.buildTabs(this.units);
    }

    validateEmailAddress(address: string): boolean {
        var input = document.createElement('input');
        input.type = "email";
        input.value = address;
        
        const isValidEmaulAddress = input.checkValidity();
        return isValidEmaulAddress;
    } 

}