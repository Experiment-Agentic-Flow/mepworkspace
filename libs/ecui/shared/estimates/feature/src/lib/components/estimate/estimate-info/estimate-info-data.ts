import { EventEmitter} from "@angular/core";
import { TranslocoService } from '@jsverse/transloco';
import { EstimateInfoSectionClient, EstimateInfoSectionJobEstimate } from '@hcworkspace/ecui/shared/estimates/data-access';
import { UnitWithCode } from '@hcworkspace/ecui/shared/units/data-access';
import { TextInputLogicMode } from "@hcworkspace/ecui/ui-common";
import { DataTypeUtils, FieldPath, FieldUtils, TextInputRules } from "@hcworkspace/ecui/utils-common";
import { EstimateInfo, EstimateInfoSections } from "../../../data/Estimate";
import { DataEntryInfo, DataEntryLogic } from "@hcworkspace/ecui/shared/components";
import { DataEntryMode, DataType, ValueToText } from "@hcworkspace/ecui/utils-common-model";
import { DataEntryRow, DataEntryCell } from "./dataentryrowcell";

export class EstimateInfoData  {
    estimateDataEntryRows: DataEntryRow[] = [];
    clientDataEntryRows: DataEntryRow[] = [];
    clientDataEntryWideRows: DataEntryRow[] = [];
    estimateTypeValueToTextMap: ValueToText[];
    estimateStatusValueToTextMap: ValueToText[];
    bidStatusValueToTextMap: ValueToText[];
    allDataEntryLogics: DataEntryLogic[] = [];
    estimateDataEntryLogicRows: DataEntryLogic[][];
    clientDataEntryLogicRows: DataEntryLogic[][];
    private booleanComboBoxEntries = [{ id: false.toString(), name: "" }, { id: true.toString(), name: "" }];
    private units: UnitWithCode[] = [];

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

        this.estimateDataEntryRows = this.createRowsForEstimateTab();
        this.clientDataEntryRows = this.createRowsForClientTab();
        this.clientDataEntryWideRows = this.createWideRowsForClientTab();
    }

    bidDueDateValidator(bidDueDate: Date): boolean {
        const startDate = this.estimateInfo.sections.jobEstimate.startDate;

        if (!startDate) {
            return true;
        }

        let startDateString = "";
        if (startDate instanceof Date) {
            startDateString = startDate.toISOString();
        } else if (typeof startDate === "string") {
            startDateString = startDate;
        }

        return startDateString != "" && bidDueDate.toISOString() < startDateString;
    }

    startDateValidator(startDate: Date): boolean {
        const bidDueDate = this.estimateInfo.sections.jobEstimate.bidDueDate;

        if (!bidDueDate) {
            return true;
        }

        let bidDueDateString = "";
        if (bidDueDate instanceof Date) {
            bidDueDateString = bidDueDate.toISOString();
        } else if (typeof bidDueDate === "string") {
            bidDueDateString = bidDueDate;
        }
        
        return bidDueDateString != "" && startDate.toISOString() > bidDueDateString;
    }    


      createRowsForEstimateTab(): DataEntryRow[] {
        const smallMaxLength = EstimateInfo.constraints.small.maxLength;
        const mediumMaxLength = EstimateInfo.constraints.medium.maxLength;
        const unitMaxLength = UnitWithCode.constraints.code.maxLength;      
        const pathPrefix = EstimateInfo.nameof("sections") + "." + EstimateInfoSections.nameof("jobEstimate") + ".";
        const translocoPrefix = EstimateInfoSections.nameof("jobEstimate") + ".";
        const estimateDataEntryRows: DataEntryRow[] = [
            { dataEntryCells: 
                [
                    {
                    labelTranslocoKey: translocoPrefix + FieldPath.nameof<EstimateInfoSectionJobEstimate>("jobSize"),
                    fieldName: pathPrefix + FieldPath.nameof<EstimateInfoSectionJobEstimate>("jobSize"),
                    fieldDisplayName: "", 
                    dataType: DataType.Number,
                    format: 'V8',
                    dataEntryMode: DataEntryMode.TextInput,
                    textInputLogicMode: TextInputLogicMode.FloatingPoint
                    },
                    {
                    labelTranslocoKey: translocoPrefix + FieldPath.nameof<EstimateInfoSectionJobEstimate>("jobUnit"),
                    fieldName: pathPrefix + FieldPath.nameof<EstimateInfoSectionJobEstimate>("jobUnit"),
                    fieldDisplayName: "", 
                    dataType: DataType.String,
                    dataEntryMode: DataEntryMode.UnitAutoComplete,
                    minTextLength: 0, 
                    maxTextLength: unitMaxLength
                    }
                ],
            },
            { dataEntryCells:
                [
                    {
                    labelTranslocoKey: translocoPrefix + FieldPath.nameof<EstimateInfoSectionJobEstimate>("jobCode"),
                    fieldName: pathPrefix + FieldPath.nameof<EstimateInfoSectionJobEstimate>("jobCode"),
                    fieldDisplayName: "", 
                    dataType: DataType.String,
                    dataEntryMode: DataEntryMode.TextInput,
                    minTextLength: 0, 
                    maxTextLength: smallMaxLength                    
                    },
                    {
                    labelTranslocoKey: translocoPrefix + FieldPath.nameof<EstimateInfoSectionJobEstimate>("jobDuration"),
                    fieldName: pathPrefix + FieldPath.nameof<EstimateInfoSectionJobEstimate>("jobDuration"),
                    fieldDisplayName: "", 
                    dataType: DataType.String,
                    dataEntryMode: DataEntryMode.TextInput,
                    minTextLength: 0, 
                    maxTextLength: smallMaxLength                    
                    },
                ],
            },   
            { dataEntryCells:
                [
                    {
                    labelTranslocoKey: translocoPrefix + FieldPath.nameof<EstimateInfoSectionJobEstimate>("estimatorName"),
                    fieldName: pathPrefix + FieldPath.nameof<EstimateInfoSectionJobEstimate>("estimatorName"),
                    fieldDisplayName: "", 
                    dataType: DataType.String,
                    dataEntryMode: DataEntryMode.TextInput,
                    minTextLength: 0, 
                    maxTextLength: mediumMaxLength
                    },
                ],
            },              
            { dataEntryCells:
                [
                    {
                    labelTranslocoKey: translocoPrefix + FieldPath.nameof<EstimateInfoSectionJobEstimate>("estimateType"),
                    fieldName: pathPrefix + FieldPath.nameof<EstimateInfoSectionJobEstimate>("estimateType"),
                    fieldDisplayName: "", 
                    dataType: DataType.String,
                    dataEntryMode: DataEntryMode.ComboBox,
                    valueToTextMap: this.estimateTypeValueToTextMap
                    },
                    {
                    labelTranslocoKey: translocoPrefix + FieldPath.nameof<EstimateInfoSectionJobEstimate>("estimateStatus"),
                    fieldName: pathPrefix + FieldPath.nameof<EstimateInfoSectionJobEstimate>("estimateStatus"),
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
                    labelTranslocoKey: translocoPrefix + FieldPath.nameof<EstimateInfoSectionJobEstimate>("bidDueDate"),
                    fieldName: pathPrefix + FieldPath.nameof<EstimateInfoSectionJobEstimate>("bidDueDate"),
                    fieldDisplayName: "", 
                    dataType: DataType.String,
                    format: 'D:T',
                    dataEntryMode: DataEntryMode.DateTimePicker,
                    dateTimeValidator: (date: Date) => this.bidDueDateValidator(date)
                    },
                ],
            },
            { dataEntryCells:
                [
                    {
                    labelTranslocoKey: translocoPrefix + FieldPath.nameof<EstimateInfoSectionJobEstimate>("bidStatus"),
                    fieldName: pathPrefix + FieldPath.nameof<EstimateInfoSectionJobEstimate>("bidStatus"),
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
                    labelTranslocoKey: translocoPrefix + FieldPath.nameof<EstimateInfoSectionJobEstimate>("startDate"),
                    fieldName: pathPrefix + FieldPath.nameof<EstimateInfoSectionJobEstimate>("startDate"),
                    fieldDisplayName: "", 
                    dataType: DataType.String,
                    format: 'D',
                    dataEntryMode: DataEntryMode.DateTimePicker,
                    dateTimeValidator: (date: Date) => this.startDateValidator(date)                    
                    },
                ],
            },
        ];
        return estimateDataEntryRows;
    }

    createRowsForClientTab(): DataEntryRow[] { 
        const smallMaxLength = EstimateInfo.constraints.small.maxLength;
        const mediumMaxLength = EstimateInfo.constraints.medium.maxLength;
        const largeMaxLength = EstimateInfo.constraints.large.maxLength;
        const sectionPathPrefix = EstimateInfo.nameof("sections") + "." + EstimateInfoSections.nameof("client") + ".";
        const translocoPrefix = EstimateInfoSections.nameof("client") + ".";
        
        // this is just a simple set of text inputs, nothing tricky
        const clientFieldNameRowsAndMaxLength: {fieldName: string, maxLength: number}[][] =  [
            [ { fieldName: FieldPath.nameof<EstimateInfoSectionClient>("name"), maxLength: largeMaxLength } ],
            [ { fieldName: FieldPath.nameof<EstimateInfoSectionClient>("contact"), maxLength: largeMaxLength }  ],
            [ { fieldName: FieldPath.nameof<EstimateInfoSectionClient>("address1"), maxLength: largeMaxLength }  ],
            [ { fieldName: FieldPath.nameof<EstimateInfoSectionClient>("address2"), maxLength: largeMaxLength }  ],
            [ { fieldName: FieldPath.nameof<EstimateInfoSectionClient>("city"), maxLength: mediumMaxLength }  ],
            [ { fieldName: FieldPath.nameof<EstimateInfoSectionClient>("stateOrProvince"), maxLength: mediumMaxLength }, { fieldName: FieldPath.nameof<EstimateInfoSectionClient>("postalCode"), maxLength: smallMaxLength} ],
            [ { fieldName: FieldPath.nameof<EstimateInfoSectionClient>("country"), maxLength: mediumMaxLength } ],
            [ { fieldName: FieldPath.nameof<EstimateInfoSectionClient>("phoneNumber"), maxLength: smallMaxLength } ],
            [ { fieldName: FieldPath.nameof<EstimateInfoSectionClient>("faxNumber"), maxLength: smallMaxLength } ],
            [ { fieldName: FieldPath.nameof<EstimateInfoSectionClient>("emailAddress"), maxLength: mediumMaxLength } ],
            [ { fieldName: FieldPath.nameof<EstimateInfoSectionClient>("websiteAddress"), maxLength: mediumMaxLength } ],
        ];
        const clientDataEntryRows: DataEntryRow[] = clientFieldNameRowsAndMaxLength.map((entries) => {
            const  cells: DataEntryCell[] = [];
            entries.forEach((entry) => {
                const isEmailAddress = entry.fieldName === FieldPath.nameof<EstimateInfoSectionClient>("emailAddress");
                const cell: DataEntryCell = {
                    labelTranslocoKey: translocoPrefix + entry.fieldName,
                    fieldName: sectionPathPrefix + entry.fieldName,
                    fieldDisplayName: "",
                    dataType: DataType.String,
                    dataEntryMode: DataEntryMode.TextInput,
                    textInputLogicMode: isEmailAddress ? TextInputLogicMode.EmailAddress : TextInputLogicMode.Text,
                    minTextLength: 0, 
                    maxTextLength: entry.maxLength                    
                };
                
                cells.push(cell);
            });
            return {dataEntryCells: cells };
        });
    
    return clientDataEntryRows;
    }

    createWideRowsForClientTab(): DataEntryRow[] { 
        const smallMaxLength = EstimateInfo.constraints.small.maxLength;
        const mediumMaxLength = EstimateInfo.constraints.medium.maxLength;
        const largeMaxLength = EstimateInfo.constraints.large.maxLength;
        const sectionPathPrefix = EstimateInfo.nameof("sections") + "." + EstimateInfoSections.nameof("client") + ".";
        const translocoPrefix = EstimateInfoSections.nameof("client") + ".";

        // this is just a simple set of text inputs, nothing tricky
        const clientFieldNameRowsAndMaxLength: {fieldName: string, maxLength: number}[][] =  [
            [ { fieldName: FieldPath.nameof<EstimateInfoSectionClient>("name"), maxLength: largeMaxLength } ],
            [ { fieldName: FieldPath.nameof<EstimateInfoSectionClient>("contact"), maxLength: largeMaxLength } ],
            [ { fieldName: FieldPath.nameof<EstimateInfoSectionClient>("address1"), maxLength: largeMaxLength } ],
            [ { fieldName: FieldPath.nameof<EstimateInfoSectionClient>("address2"), maxLength: largeMaxLength } ],
            [ { fieldName: FieldPath.nameof<EstimateInfoSectionClient>("city"), maxLength: mediumMaxLength }, { fieldName: FieldPath.nameof<EstimateInfoSectionClient>("stateOrProvince"), maxLength: mediumMaxLength } ], 
            [ { fieldName: FieldPath.nameof<EstimateInfoSectionClient>("postalCode"), maxLength: smallMaxLength }, { fieldName: FieldPath.nameof<EstimateInfoSectionClient>("country"), maxLength: mediumMaxLength } ],
            [ { fieldName: FieldPath.nameof<EstimateInfoSectionClient>("phoneNumber"), maxLength: smallMaxLength },  { fieldName: FieldPath.nameof<EstimateInfoSectionClient>("faxNumber"), maxLength: smallMaxLength } ],
            [ { fieldName: FieldPath.nameof<EstimateInfoSectionClient>("emailAddress"), maxLength: mediumMaxLength }, { fieldName: FieldPath.nameof<EstimateInfoSectionClient>("websiteAddress"), maxLength: mediumMaxLength } ],
        ];

        const clientDataEntryRows: DataEntryRow[] = clientFieldNameRowsAndMaxLength.map((entries) => {
            const  cells: DataEntryCell[] = [];
            entries.forEach((entry) => {
                const isEmailAddress = entry.fieldName === FieldPath.nameof<EstimateInfoSectionClient>("emailAddress");               
                const cell: DataEntryCell = {
                    labelTranslocoKey: translocoPrefix + entry.fieldName,
                    fieldName: sectionPathPrefix + entry.fieldName,
                    fieldDisplayName: "",
                    dataType: DataType.String,
                    dataEntryMode: DataEntryMode.TextInput,
                    textInputLogicMode: isEmailAddress ? TextInputLogicMode.EmailAddress : TextInputLogicMode.Text,
                    minTextLength: 0, 
                    maxTextLength: entry.maxLength                    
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
                logic.setUpUnitAutoComplete(this.units);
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
        // NOTE: cell.labelTranslocoKey can be empty for 'spacer' entries
        const fieldDisplayName = cell.labelTranslocoKey ? this.translation.translate("fieldDisplayNames.estimate.estimateInfo.sections." + cell.labelTranslocoKey) : "";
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
        
        entry.dateTimeValidator = cell.dateTimeValidator;

        const value = FieldUtils.getFieldValue(this.estimateInfo, cell.fieldName) ?? DataTypeUtils.defaultValueFromDataType(cell.dataType);
        const elementId = "estinfo-id:" + cell.fieldName;

        const logic = new DataEntryLogic(elementId, value, entry, this.cellValueChanged);

        logic.colClassNumber = cell.colClassNumber;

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

        return logic;
    }

    languageChanged() {
        this.allDataEntryLogics.forEach((logic) => {
            if (logic.textInputLogic) {
                logic.textInputLogic.localeChanged();
            }
        });        
    }
}