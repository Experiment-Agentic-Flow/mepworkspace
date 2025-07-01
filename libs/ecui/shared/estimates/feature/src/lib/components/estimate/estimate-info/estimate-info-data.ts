import { EventEmitter} from "@angular/core";
import { TranslocoService } from '@ngneat/transloco';
import { EstimateInfoSectionClient, EstimateInfoSectionEstimate } from '@hcworkspace/ecui/shared/estimates/data-access';
import { UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { TextInputLogicMode } from "@hcworkspace/ecui/ui-common";
import { DataTypeUtils, FieldPath, FieldUtils, TextInputRules } from "@hcworkspace/ecui/utils-common";
import { EstimateInfo, EstimateInfoSections } from "../../../data/Estimate";
import { DataEntryInfo, DataEntryLogic } from "@hcworkspace/ecui/shared/components";
import { DataEntryMode, DataType, ValueToText } from "@hcworkspace/ecui/utils-common-model";

export interface DataEntryCell {
    fieldName: string;
    fieldDisplayName: string;
    labelTranslocoKey: string;
    dataType: DataType;
    dataEntryMode: DataEntryMode;
    isReadOnly?: boolean;
    textInputLogicMode?: TextInputLogicMode, 
    format?: string;
    valueToTextMap?: ValueToText[];
    bootstrapCol?: number;
    minTextLength?: number, 
    maxTextLength?: number,
    minNumericValue?: number
    maxNumericValue?: number
}

export interface DataEntryRow {
    dataEntryCells: DataEntryCell[];
}

export class EstimateInfoData  {
    estimateDataEntryRows: DataEntryRow[] = [];
    clientDataEntryRows: DataEntryRow[] = [];
    clientDataEntryWideRows: DataEntryRow[] = [];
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
        "civil",
        "commercial",
        "government",
        "industrial",
        "institutional",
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
        public estimateInfo: EstimateInfo,
        public updated?: EventEmitter<{fieldName: string, oldValue: any}>) {
        const translocoPrefix = "estimateInfo.dropList";

        this.estimateTypeValueToTextMap = this.estimateTypeIds.map((id) => new ValueToText(id, this.translation.translate(translocoPrefix+".estimateType."+id)));
        this.estimateStatusValueToTextMap = this.estimateStatusIds.map((id) => new ValueToText(id, this.translation.translate(translocoPrefix+".estimateStatus."+id)));
        this.bidStatusValueToTextMap = this.bidStatusIds.map((id) => new ValueToText(id, this.translation.translate(translocoPrefix+".bidStatus."+id)));

        this.estimateTypeValueToTextMap.splice(0, 0, new ValueToText("", ""));
        this.estimateStatusValueToTextMap.splice(0, 0, new ValueToText("", ""));
        this.bidStatusValueToTextMap.splice(0, 0, new ValueToText("", ""));

        this.estimateDataEntryRows = this.createRowsForProjectTab();
        this.clientDataEntryRows = this.createRowsForClientTab();
        this.clientDataEntryWideRows = this.createWideRowsForClientTab();
    }

    public units: UnitWithCode[] = [];
    public allDataEntryLogics: DataEntryLogic[] = [];
    public estimateDataEntryLogicRows: DataEntryLogic[][];
    public clientDataEntryLogicRows: DataEntryLogic[][];
    private booleanComboBoxEntries = [{ id: false.toString(), name: "" }, { id: true.toString(), name: "" }];

    createRowsForProjectTab(): DataEntryRow[] {
        const pathPrefix = FieldPath.nameof<EstimateInfo>("sections") + "." + FieldPath.nameof<EstimateInfoSections>("estimate") + ".";
        const translocoPrefix = "estimate.";        
        const estimateDataEntryRows: DataEntryRow[] = [
            { dataEntryCells: 
                [
                    {
                    labelTranslocoKey: translocoPrefix + FieldPath.nameof<EstimateInfoSectionEstimate>("projectSize"),
                    fieldName: pathPrefix + FieldPath.nameof<EstimateInfoSectionEstimate>("projectSize"),
                    fieldDisplayName: "", 
                    dataType: DataType.Number,
                    format: 'V8',
                    dataEntryMode: DataEntryMode.TextInput,
                    textInputLogicMode: TextInputLogicMode.FloatingPoint
                    },
                    {
                    labelTranslocoKey: translocoPrefix + FieldPath.nameof<EstimateInfoSectionEstimate>("projectUnit"),
                    fieldName: pathPrefix + FieldPath.nameof<EstimateInfoSectionEstimate>("projectUnit"),
                    fieldDisplayName: "", 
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
                    fieldName: pathPrefix + FieldPath.nameof<EstimateInfoSectionEstimate>("projectCode"),
                    fieldDisplayName: "", 
                    dataType: DataType.String,
                    dataEntryMode: DataEntryMode.TextInput
                    },
                    {
                    labelTranslocoKey: translocoPrefix + FieldPath.nameof<EstimateInfoSectionEstimate>("projectDuration"),
                    fieldName: pathPrefix + FieldPath.nameof<EstimateInfoSectionEstimate>("projectDuration"),
                    fieldDisplayName: "", 
                    dataType: DataType.String,
                    dataEntryMode: DataEntryMode.TextInput
                    },
                ],
            },   
            { dataEntryCells:
                [
                    {
                    labelTranslocoKey: translocoPrefix + FieldPath.nameof<EstimateInfoSectionEstimate>("estimator"),
                    fieldName: pathPrefix + FieldPath.nameof<EstimateInfoSectionEstimate>("estimator"),
                    fieldDisplayName: "", 
                    dataType: DataType.String,
                    dataEntryMode: DataEntryMode.TextInput
                    },
                ],
            },              
            { dataEntryCells:
                [
                    {
                    labelTranslocoKey: translocoPrefix + FieldPath.nameof<EstimateInfoSectionEstimate>("estimateType"),
                    fieldName: pathPrefix + FieldPath.nameof<EstimateInfoSectionEstimate>("estimateType"),
                    fieldDisplayName: "", 
                    dataType: DataType.String,
                    dataEntryMode: DataEntryMode.ComboBox,
                    valueToTextMap: this.estimateTypeValueToTextMap
                    },
                    {
                    labelTranslocoKey: translocoPrefix + FieldPath.nameof<EstimateInfoSectionEstimate>("estimateStatus"),
                    fieldName: pathPrefix + FieldPath.nameof<EstimateInfoSectionEstimate>("estimateStatus"),
                    fieldDisplayName: "", 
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
                    fieldName: pathPrefix + FieldPath.nameof<EstimateInfoSectionEstimate>("startDate"),
                    fieldDisplayName: "", 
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
                    fieldName: pathPrefix + FieldPath.nameof<EstimateInfoSectionEstimate>("bidStatus"),
                    fieldDisplayName: "", 
                    dataType: DataType.String,
                    dataEntryMode: DataEntryMode.ComboBox,
                    valueToTextMap: this.bidStatusValueToTextMap
                    },
                    {
                    labelTranslocoKey: "",
                    fieldName: "",
                    fieldDisplayName: "", 
                    dataType: DataType.String,
                    dataEntryMode: DataEntryMode.None,
                    },
                ]
            },    
            { dataEntryCells:
                [
                    {
                    labelTranslocoKey: translocoPrefix + FieldPath.nameof<EstimateInfoSectionEstimate>("bidDueDate"),
                    fieldName: pathPrefix + FieldPath.nameof<EstimateInfoSectionEstimate>("bidDueDate"),
                    fieldDisplayName: "", 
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
        const sectionPathPrefix = FieldPath.nameof<EstimateInfo>("sections") + "." + FieldPath.nameof<EstimateInfoSections>("client") + ".";
        const translocoPrefix = "client.";

        // this is just a simple set of text inputs, nothing tricky
        const clientFieldNameRows = [
            [ FieldPath.nameof<EstimateInfoSectionClient>("name") ],
            [ FieldPath.nameof<EstimateInfoSectionClient>("contact") ],
            [ FieldPath.nameof<EstimateInfoSectionClient>("address1") ],
            [ FieldPath.nameof<EstimateInfoSectionClient>("address2") ],
            [ FieldPath.nameof<EstimateInfoSectionClient>("city") ],
            [ FieldPath.nameof<EstimateInfoSectionClient>("stateOrProvince"), FieldPath.nameof<EstimateInfoSectionClient>("postalCode") ],
            [ FieldPath.nameof<EstimateInfoSectionClient>("country") ],
            [ FieldPath.nameof<EstimateInfoSectionClient>("phoneNumber") ],
            [ FieldPath.nameof<EstimateInfoSectionClient>("faxNumber") ],
            [ FieldPath.nameof<EstimateInfoSectionClient>("emailAddress") ],
            [ FieldPath.nameof<EstimateInfoSectionClient>("websiteAddress") ],
        ];
        const clientDataEntryRows: DataEntryRow[] = clientFieldNameRows.map((fieldNames) => {
            const  cells: DataEntryCell[] = [];
            fieldNames.forEach((fieldName) => {
                const isEmailAddress = fieldName === FieldPath.nameof<EstimateInfoSectionClient>("emailAddress");
                const cell: DataEntryCell = {
                    labelTranslocoKey: translocoPrefix + fieldName,
                    fieldName: sectionPathPrefix + fieldName,
                    fieldDisplayName: "",
                    dataType: DataType.String,
                    dataEntryMode: DataEntryMode.TextInput,
                    textInputLogicMode: isEmailAddress ? TextInputLogicMode.EmailAddress : TextInputLogicMode.Text                    
                };
                
                cells.push(cell);
            });
            return {dataEntryCells: cells };
        });
    
    return clientDataEntryRows;
    }

    createWideRowsForClientTab(): DataEntryRow[] { 
        const sectionPathPrefix = FieldPath.nameof<EstimateInfo>("sections") + "." + FieldPath.nameof<EstimateInfoSections>("client") + ".";
        const translocoPrefix = "client.";

        // this is just a simple set of text inputs, nothing tricky
        const clientFieldNameRows = [
            [ FieldPath.nameof<EstimateInfoSectionClient>("name") ],
            [ FieldPath.nameof<EstimateInfoSectionClient>("contact") ],
            [ FieldPath.nameof<EstimateInfoSectionClient>("address1") ],
            [ FieldPath.nameof<EstimateInfoSectionClient>("address2") ],
            [ FieldPath.nameof<EstimateInfoSectionClient>("city"), FieldPath.nameof<EstimateInfoSectionClient>("stateOrProvince") ], 
            [ FieldPath.nameof<EstimateInfoSectionClient>("postalCode"), FieldPath.nameof<EstimateInfoSectionClient>("country") ],
            [ FieldPath.nameof<EstimateInfoSectionClient>("phoneNumber"),  FieldPath.nameof<EstimateInfoSectionClient>("faxNumber") ],
            [ FieldPath.nameof<EstimateInfoSectionClient>("emailAddress"), FieldPath.nameof<EstimateInfoSectionClient>("websiteAddress") ],
        ];

        const clientDataEntryRows: DataEntryRow[] = clientFieldNameRows.map((fieldNames) => {
            const  cells: DataEntryCell[] = [];
            fieldNames.forEach((fieldName) => {
                const isEmailAddress = fieldName === FieldPath.nameof<EstimateInfoSectionClient>("emailAddress");               
                const cell: DataEntryCell = {
                    labelTranslocoKey: translocoPrefix + fieldName,
                    fieldName: sectionPathPrefix + fieldName,
                    fieldDisplayName: "",
                    dataType: DataType.String,
                    dataEntryMode: DataEntryMode.TextInput,
                    textInputLogicMode: isEmailAddress ? TextInputLogicMode.EmailAddress : TextInputLogicMode.Text
                };
                
                cells.push(cell);
            });
            return {dataEntryCells: cells };
        });
    
    return clientDataEntryRows;
    }


    cellValueChanged = (id: string, fieldName: string, dataType: DataType, newValue: any) => {
        const oldValue = FieldUtils.getFieldValue(this.estimateInfo, fieldName) ?? DataTypeUtils.defaultValueFromDataType(dataType);
        const applyChange = oldValue !== newValue;

        if (applyChange) {
            FieldUtils.setFieldValue(this.estimateInfo, fieldName, newValue);        
            if (this.updated) {
                const data = { fieldName: fieldName, oldValue: oldValue };
                this.updated.emit(data);
            }
        }
    };

    setupUnits(units: UnitWithCode[]) {
        this.units = units;
        this.allDataEntryLogics.forEach((logic) => {
            if (logic.dataEntryMode === DataEntryMode.UnitAutoComplete){
                logic.setupByCodeAutoComplete(this.units);
            }
        });
    }
   
    buildTabs() {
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
                let logic = this.dataEntryCellToLogic(cell);
                this.allDataEntryLogics.push(logic); 
                rows[index].push(logic);
            });
        });
    }

    dataEntryCellToLogic(cell: DataEntryCell) : DataEntryLogic {
        const fieldDisplayName = this.translation.translate("fieldDisplayNames.estimateInfo." + cell.labelTranslocoKey);
        const entry = new DataEntryInfo(
            cell.dataEntryMode,
            cell.fieldName,
            cell.dataType,
            fieldDisplayName,
            "100%",
            cell.dataType === DataType.Number ? "right" : "left",
            cell.format,
            cell.textInputLogicMode,
            cell.minTextLength || cell.maxTextLength ? new TextInputRules(cell.minTextLength, cell.maxTextLength) : undefined,
            cell.isReadOnly,
            cell.valueToTextMap
        );
        
        const value = FieldUtils.getFieldValue(this.estimateInfo, cell.fieldName) ?? DataTypeUtils.defaultValueFromDataType(cell.dataType);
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
            //will do this elsewhere;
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

        if (entry.isReadOnly) 
            logic.disabled = true;
        
        if (logic.textInputLogic)
            logic.textInputLogic.completeEditAfterMillisecondDelay = 750;

        return logic;
    }

    languageChanged() {
        this.allDataEntryLogics.forEach((logic) => {
            if (logic.textInputLogic) {
                logic.textInputLogic.localeChanged();
            }
        });        

        this.buildTabs();
    }
}