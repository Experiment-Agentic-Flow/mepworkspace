import { DataType, ValueToText } from  "@hcworkspace/ecui/utils-common";
import { FieldInfo, FieldValueRec, FieldValueGetter } from  "@hcworkspace/ecui/utils-common";
import { FieldUtils } from  "@hcworkspace/ecui/utils-common";
import { TemplateFieldInfo } from  "@hcworkspace/ecui/utils-common";
import { EstimateFieldInfoTemplates } from './EstimateFieldInfoTemplates';
import { TypeId } from './TypeId'
import { TranslocoService } from '@ngneat/transloco';
import { WbsType } from './WbsType';
import { EstimateItem } from './EstimateItem';
import { MarkupCalcType, TotalsPageItem, TotalsPageItemType } from "./totalspageitem";

export class EstimateFieldsLoader {

    // Callers, incl. mocks, set it up
    static translation:TranslocoService;

    // static getDefaultTemplateFields(typeId: string): Array<TemplateFieldInfo> {
    //     let fields = new Array<TemplateFieldInfo>();
    //     let templateFields: any[] = [];

    //     if (typeId == TypeId.EstimateItem)
    //         templateFields = EstimateFieldInfoTemplates.buildTemplateFieldsEstimateItems(EstimateFieldsLoader.translation);
    //     else if (typeId == TypeId.WbsItem)
    //         templateFields = EstimateFieldInfoTemplates.templateFieldsWbsItems;
    //     else if (typeId == TypeId.WbsType)
    //         templateFields = EstimateFieldInfoTemplates.templateFieldsWbsTypes;
    //     else if (typeId == TypeId.CostType)
    //         templateFields = EstimateFieldInfoTemplates.templateFieldsCostTypes;
    //     /*
    // else if (typeId == CostCenter.typeId)
    //     templateFields = EstimateFieldInfoTemplates.templateFieldsCostCenters;
    // else if (typeId == Formula.typeId)
    //     templateFields = EstimateFieldInfoTemplates.templateFieldsFormulas;
    // else if (typeId == FormulaVariable.typeId)
    //     templateFields = EstimateFieldInfoTemplates.templateFieldsFormulaVariables;
    // else if (typeId == FormulaVariableChoice.typeId)
    //     templateFields = EstimateFieldInfoTemplates.templateFieldsFormulaVariableChoices;
    // else if (typeId == UnitOfMeasure.typeId)
    //     templateFields = EstimateFieldInfoTemplates.templateFieldsUnitOfMeasures;
    // else if (typeId == UnitType.typeId)
    //     templateFields = EstimateFieldInfoTemplates.templateFieldsUnitTypes;
    //     */
    //     for (let ix = 0; ix < templateFields.length; ix++) {
    //         let templateField = templateFields[ix];
    //         let field = new TemplateFieldInfo(templateField.fieldName, templateField.fieldDisplayName, templateField.dataType, templateField.align, templateField.width, templateField.format, templateField.templateTableTypeId, templateField.templateTestProperty);

    //         fields.push(field);
    //     }

    //     return fields;
    // }
    /*
    getFieldInfos(typeId: string, data?: object): FieldInfo[] {

        if (typeId == EstimateItem.typeId)
            return EstimateFieldsLoader.getEstimateItemFieldInfos(data as Estimate);
        else if (typeId == WbsItem.typeId)
            return [];
        else if (typeId == WbsType.typeId)
            return [];
        else if (typeId == CostType.typeId)
            return [];
        else if (typeId == CostCenter.typeId)
            return [];
        else if (typeId == Formula.typeId)
            return [];
        else if (typeId == FormulaVariable.typeId)
            return [];
        else if (typeId == FormulaVariableChoice.typeId)
            return [];
        else if (typeId == UnitOfMeasure.typeId)
            return [];
        else if (typeId == UnitType.typeId)
            return [];

        return [];
    }
    */

    static translateValueToTextMap(fieldInfo: FieldInfo, translation: TranslocoService) {
        if (fieldInfo.valueToTextMap) {
            fieldInfo.valueToTextMap.forEach(elem => { 
                if (elem.translationKey) 
                    elem.text = translation.translate(elem.translationKey);
            });
        }
    }

    static cloneFieldInfo(fieldInfo: FieldInfo) {
        const cloned = new FieldInfo(fieldInfo.fieldName, fieldInfo.fieldDisplayName, fieldInfo.dataType);
        Object.assign(cloned, fieldInfo);
        if (fieldInfo.valueToTextMap)
            cloned.valueToTextMap = fieldInfo.valueToTextMap.map(elem => new ValueToText(elem.value, elem.text, elem.translationKey));

        return cloned;
    }

    static getAddField(ifield: TemplateFieldInfo, record: object): boolean {
        let addField = true;
        if (ifield.templateTestProperty) {
            // templateTestProperty is either string or function
            if (typeof ifield.templateTestProperty === "string")
                addField = record[ifield.templateTestProperty];
            else //if (typeof ifield.templateTestProperty === "function")
                addField = ifield.templateTestProperty(record);
        }
        return addField;
    }

    static doFieldInfo(fieldInfo: FieldInfo, translocoService: TranslocoService, record?: object) {
        if (fieldInfo.fieldName.startsWith(EstimateItem.nameof("costItemsByCode"))) {
            if (fieldInfo.fieldName.endsWith("isCostItemPopulated")) {
              /* TODO: someday
              const iconName = record["iconName"];
              if (iconName) {
                  fieldInfo.valueToTextMap = [{ value: true, text: iconName }];
                  fieldInfo.displayAsIcon = true;
              }
              */
            } else if (fieldInfo.fieldName.endsWith("conversionUnit")) {
              if (fieldInfo.valueToTextMap && fieldInfo.valueToTextMap.length === 2) {
                fieldInfo.valueToTextMap[0].text = translocoService.translate("productivityUnit.timeOverQuantity");
                fieldInfo.valueToTextMap[1].text = translocoService.translate("productivityUnit.quantityOverTime");
              }
            }
        } else if (fieldInfo.fieldName.startsWith(EstimateItem.nameof("wbsItemsByCode"))) {
            const wbsType = record as WbsType;
            if (wbsType.wbsHierarchy)
                fieldInfo.fieldDisplayName = WbsType.defaultFieldDisplayName(wbsType.wbsHierarchy.name, fieldInfo.fieldDisplayName);
        }
    }

    // Build an array of fieldinfos that represent all available estimateItem fieldInfos for this estimate.  This means
    // we will iterate through all the WbsTypes and all the CostTypes and expand out from the templates.  So there will be a
    // template for the WsbItem "name" field.  We will generate fields called Minor Section Name, Major Section Name, Division Name,
    // Location Name, etc. based on the fact that there is a Minor Section WBS and a Major Section WBS, etc. associated with this estimate.
    static getEstimateItemFieldInfos(translocoService: TranslocoService, templates: TemplateFieldInfo[], costTypes?: object[], wbsTypes?: object[]): FieldInfo[] {
        const fieldInfos: FieldInfo[] = [];
        const ifields = templates;

        if (ifields === undefined)
            return fieldInfos;

        for (const ifield of ifields) {

            if (!ifield.templateTableTypeId) {
                const fieldInfo = EstimateFieldsLoader.cloneFieldInfo(ifield.fieldInfo);
                EstimateFieldsLoader.translateValueToTextMap(fieldInfo, translocoService);

                const fieldDisplayName = EstimateFieldInfoTemplates.translateDisplayNames(TypeId.EstimateItem, translocoService, ifield.fieldInfo.fieldName, costTypes);
                if (fieldDisplayName)
                    fieldInfo.fieldDisplayName = fieldDisplayName;
                fieldInfos.push(fieldInfo);
            } else if (costTypes || wbsTypes) {
                let records: object[] | undefined;
                // resolveFieldNameCurlyKeys doesn't use valueGetter
                //let valueGetter: FieldValueGetter = { getFieldValue: (rec: object, fieldName: string) => FieldPath.getValueFromPropertyPath(rec, fieldName) };
                if (ifield.templateTableTypeId === TypeId.CostType) {
                    records = costTypes;
                    //valueGetter = { getFieldValue: (rec: FieldValueRec, fieldName: string) => FieldPath.getValueFromPropertyPath(rec, fieldName) };
                } else if (ifield.templateTableTypeId === TypeId.WbsType) {
                    records = wbsTypes; // do this filtering before sending wbsTypes => .filter(wt => wt.isOnline);
                    //valueGetter = { getFieldValue: (rec: FieldValueRec, fieldName: string) => FieldPath.getValueFromPropertyPath(rec, fieldName) };
                }

                if (records) {
                    for (const record of records) {
                        let addField = EstimateFieldsLoader.getAddField(ifield, record);

                        if (addField) {
                            const fieldInfo = EstimateFieldsLoader.cloneFieldInfo(ifield.fieldInfo);
                            EstimateFieldsLoader.translateValueToTextMap(fieldInfo, translocoService);

                            let fieldDisplayName = EstimateFieldInfoTemplates.translateDisplayNames(TypeId.EstimateItem, translocoService, ifield.fieldInfo.fieldName, record);
                            if (fieldDisplayName)
                                fieldInfo.fieldDisplayName = fieldDisplayName;

                            fieldDisplayName = FieldUtils.resolveFieldNameCurlyKeys(record, undefined, fieldInfo.fieldDisplayName, DataType.String).toString();
                            if (fieldDisplayName !== "") {
                                const fieldName = FieldUtils.resolveFieldNameCurlyKeys(record, undefined, fieldInfo.fieldName, DataType.String).toString();
                                fieldInfo.fieldName = fieldName;
                                fieldInfo.fieldDisplayName = fieldDisplayName;

                                EstimateFieldsLoader.doFieldInfo(fieldInfo, translocoService, record);
                                fieldInfos.push(fieldInfo);
                            }
                        }
                    }
                }
            }
        }

        return fieldInfos;
    }

    // Build an array of fieldinfos that represent all available totalsPageRowItem fieldInfos and translate the fieldDisplayNames.
    static getTotalsPageRowItemFieldInfos(translocoService: TranslocoService, templates: TemplateFieldInfo[], costTypes?: object[]): FieldInfo[] {
        const fieldInfos: FieldInfo[] = [];
        const ifields = templates;

        if (ifields) {
            for (const ifield of ifields) {
                if (!ifield.templateTableTypeId) {
                    const fieldInfo = EstimateFieldsLoader.cloneFieldInfo(ifield.fieldInfo);
                    EstimateFieldsLoader.translateValueToTextMap(fieldInfo, translocoService);
        
                    const fieldDisplayName = EstimateFieldInfoTemplates.translateDisplayNames(TypeId.TotalsPageRowItem, translocoService, ifield.fieldInfo.fieldName);
                    //let fieldDisplayName = translocoService.translate("fieldDisplayNames.totalsPageItem." + ifield.fieldInfo.fieldName);
                    if (fieldDisplayName)
                        fieldInfo.fieldDisplayName = fieldDisplayName;
                    fieldInfos.push(fieldInfo);
                } else if (costTypes) {
                    let records: object[] | undefined;
                    // resolveFieldNameCurlyKeys doesn't use valueGetter
                    //let valueGetter: FieldValueGetter = { getFieldValue: (rec: object, fieldName: string) => FieldPath.getValueFromPropertyPath(rec, fieldName) };
                    if (ifield.templateTableTypeId === TypeId.CostType) {
                        records = costTypes;
                        //valueGetter = { getFieldValue: (rec: FieldValueRec, fieldName: string) => FieldPath.getValueFromPropertyPath(rec, fieldName) };
                    } 
    
                    if (records) {
                        for (const record of records) {
                            let addField = EstimateFieldsLoader.getAddField(ifield, record);
    
                            if (addField) {
                                const fieldInfo = EstimateFieldsLoader.cloneFieldInfo(ifield.fieldInfo);
                                EstimateFieldsLoader.translateValueToTextMap(fieldInfo, translocoService);
    
                                let fieldDisplayName = EstimateFieldInfoTemplates.translateDisplayNames(TypeId.TotalsPageRowItem, translocoService, ifield.fieldInfo.fieldName, record);
                                if (fieldDisplayName)
                                    fieldInfo.fieldDisplayName = fieldDisplayName;
    
                                fieldDisplayName = FieldUtils.resolveFieldNameCurlyKeys(record, undefined, fieldInfo.fieldDisplayName, DataType.String).toString();
                                if (fieldDisplayName !== "") {
                                    const fieldName = FieldUtils.resolveFieldNameCurlyKeys(record, undefined, fieldInfo.fieldName, DataType.String).toString();
                                    fieldInfo.fieldName = fieldName;
                                    fieldInfo.fieldDisplayName = fieldDisplayName;
    
                                    fieldInfos.push(fieldInfo);
                                }
                            }
                        }
                    }
                }
            }
        }
        return fieldInfos;
    }

    // Build an array of fieldinfos that represent all available totalsPageItem fieldInfos and translate the fieldDisplayNames.
    static getTotalsPageItemFieldInfos(translocoService: TranslocoService, templates: TemplateFieldInfo[], costTypes?: object[]): FieldInfo[] {
      const fieldInfos: FieldInfo[] = [];
      const ifields = templates;
      const tpiValueMap = {};
      let valueKey: { value: any, key: string }[];
      tpiValueMap[TotalsPageItem.nameof("type")] = [
            { value: TotalsPageItemType.Markup, key: 'estimates.estimate.manageTotalsPage.dropdown.markupOption' },
            { value: TotalsPageItemType.Subtotal, key: 'estimates.estimate.manageTotalsPage.dropdown.subtotalOption' },
            { value: TotalsPageItemType.Spacer, key: 'estimates.estimate.manageTotalsPage.dropdown.spacerOption' },
            { value: TotalsPageItemType.NetCosts, key: 'estimates.estimate.manageTotalsPage.typeLabels.netCosts' },
            { value: TotalsPageItemType.GrandTotal, key: 'estimates.estimate.manageTotalsPage.typeLabels.grandTotal' }
          ];
      tpiValueMap[TotalsPageItem.nameof("calcType")] = [
            { value: MarkupCalcType.Percent, key: 'estimates.estimate.manageTotalsPage.typeLabels.percent' },
            { value: MarkupCalcType.PerHour, key: 'estimates.estimate.manageTotalsPage.typeLabels.perHour' },
            { value: MarkupCalcType.LumpSum, key: 'estimates.estimate.manageTotalsPage.typeLabels.lumpSum' },
          ];
      tpiValueMap[TotalsPageItem.nameof("compoundingSubtotal")] = [
            { value: true, key: 'estimates.estimate.manageTotalsPage.compounding' },
            { value: false, key: 'estimates.estimate.manageTotalsPage.simple' }
          ];

      if (ifields) {
          for (const ifield of ifields) {
            const fieldInfo = EstimateFieldsLoader.cloneFieldInfo(ifield.fieldInfo);
            EstimateFieldsLoader.translateValueToTextMap(fieldInfo, translocoService);

            const fieldDisplayName = EstimateFieldInfoTemplates.translateDisplayNames(TypeId.TotalsPageItem, translocoService, ifield.fieldInfo.fieldName);
              //let fieldDisplayName = translocoService.translate("fieldDisplayNames.totalsPageItem." + ifield.fieldInfo.fieldName);
              if (fieldDisplayName)
                  fieldInfo.fieldDisplayName = fieldDisplayName;
              
              valueKey = tpiValueMap[fieldInfo.fieldName];

              if (valueKey) {
                  fieldInfo.valueToTextMap = [];
                  valueKey.forEach(ct => {
                      fieldInfo.valueToTextMap.push (new ValueToText(ct.value, translocoService.translate(ct.key)));
                  });
              } 
        
              fieldInfos.push(fieldInfo);
          }
      }
      return fieldInfos;
  }

    // Build an array of fieldinfos that represent all available wbsItem fieldInfos and translate the fieldDisplayNames.
    static getWbsItemFieldInfos(translocoService: TranslocoService, templates: TemplateFieldInfo[]): FieldInfo[] {
      const fieldInfos: FieldInfo[] = [];
      const ifields = templates;

      if (ifields) {
          for (const ifield of ifields) {
            const fieldInfo = EstimateFieldsLoader.cloneFieldInfo(ifield.fieldInfo);
            EstimateFieldsLoader.translateValueToTextMap(fieldInfo, translocoService);

            const fieldDisplayName = EstimateFieldInfoTemplates.translateDisplayNames(TypeId.WbsItem, translocoService, ifield.fieldInfo.fieldName);
              if (fieldDisplayName)
                  fieldInfo.fieldDisplayName = fieldDisplayName;
              fieldInfos.push(fieldInfo);
          }
      }
      return fieldInfos;
  }

    // Build an array of fieldinfos that represent all available totalsPageItem fieldInfos and translate the fieldDisplayNames.
  static getEstimateFieldInfos(translocoService: TranslocoService, templates: TemplateFieldInfo[]): FieldInfo[] {
      const fieldInfos: FieldInfo[] = [];
      const ifields = templates;

      if (ifields) {
          for (const ifield of ifields) {
              const fieldInfo = EstimateFieldsLoader.cloneFieldInfo(ifield.fieldInfo);
              EstimateFieldsLoader.translateValueToTextMap(fieldInfo, translocoService);

              const fieldDisplayName = EstimateFieldInfoTemplates.translateDisplayNames(TypeId.Estimate, translocoService, ifield.fieldInfo.fieldName);
              //let fieldDisplayName = translocoService.translate("fieldDisplayNames.totalsPageItem." + ifield.fieldInfo.fieldName);
              if (fieldDisplayName)
                  fieldInfo.fieldDisplayName = fieldDisplayName;
              fieldInfos.push(fieldInfo);
          }
      }
      return fieldInfos;
  }


    // Build an array of fieldinfos that represent all available WbsItem fieldInfos for this estimate and wbsType.  Based on the
    // WbsType, certain fields may or may not be included.  For example, if this is the kind of WBS without a code (e.g. Location or Material Class)
    // then no "Code" field will be generated
    // Not in Use - Uncomment when needed and cover unit test as well
    // static getWbsItemFieldInfos(templates: TemplateFieldInfo[], wbsTypeGetter?: (code: string) => object, wbsTypeCode?: string): Array<FieldInfo> {
    //     let fields: FieldInfo[] = [];
    //     let ifields = templates;//Opt ? templatesOpt : EstimateFieldsLoader.getDefaultTemplateFields(TypeId.WbsItem);
    //     //let ifields = estimate ? estimate.estimateFieldInfoTemplates.get(WbsItem.typeId) : EstimateFieldsLoader.getDefaultTemplateFields(WbsItem.typeId);
    //     let valueGetter: FieldValueGetter = { getFieldValue: (rec: FieldValueRec, fieldName: string) => { return rec.getFieldValue(fieldName); } };

    //     if (ifields == undefined)
    //         return fields;

    //     for (let ifield of ifields) {
    //         //if (ifield.tableType !== EstRecType.WbsItem)
    //         //    continue;

    //         try {
    //             if (!ifield.templateTableTypeId) {
    //                 let fieldInfo = new FieldInfo(ifield.fieldInfo.fieldName,
    //                     ifield.fieldInfo.fieldDisplayName,
    //                     ifield.fieldInfo.dataType);
    //                 Object.assign(fieldInfo, ifield.fieldInfo);
    //                 fields.push(fieldInfo);
    //             } else if (true) {
    //                 let records: object[] = [];
    //                 if (ifield.templateTableTypeId == TypeId.WbsType && wbsTypeCode && wbsTypeGetter) {
    //                     let wbsType = wbsTypeGetter(wbsTypeCode);
    //                     if (wbsType)
    //                         records.push(wbsType);
    //                 }

    //                 if (records) {
    //                     for (let record of records) {
    //                         let addField = true;
    //                         if (ifield.templateTestProperty) {
    //                             addField = record[ifield.templateTestProperty];
    //                         }

    //                         if (addField) {
    //                             let fieldInfo = new FieldInfo(ifield.fieldInfo.fieldName, ifield.fieldInfo.fieldDisplayName, ifield.fieldInfo.dataType);
    //                             Object.assign(fieldInfo, ifield.fieldInfo);
    //                             let fieldDisplayName = FieldUtils.resolveFieldNameCurlyKeys(record, valueGetter,
    //                                 ifield.fieldInfo.fieldDisplayName,
    //                                 DataType.String).toString();
    //                             let fieldName =
    //                                 FieldUtils.resolveFieldNameCurlyKeys(record, valueGetter, ifield.fieldInfo.fieldName, DataType.String).toString();

    //                             fieldInfo.fieldName = fieldName;
    //                             fieldInfo.fieldDisplayName = fieldDisplayName;
    //                             fields.push(fieldInfo);
    //                         }
    //                     }
    //                 }
    //             }
    //         } catch (ex) {
    //             TwineException.logException(ex);
    //         }

    //     }

    //     return fields;
    // }

    // static getWbsTypeFieldInfos(templatesOpt?: TemplateFieldInfo[]): Array<FieldInfo> {
    //     let templates = templatesOpt ? templatesOpt : EstimateFieldsLoader.getDefaultTemplateFields(TypeId.WbsType);
    //     return this.getFieldInfosFromTemplate(templates);
    // }

    // static getCostTypeFieldInfos(templatesOpt?: TemplateFieldInfo[]): Array<FieldInfo> {
    //     let templates = templatesOpt ? templatesOpt : EstimateFieldsLoader.getDefaultTemplateFields(TypeId.CostType);
    //     return this.getFieldInfosFromTemplate(templates);
    // }
    /*
    static getCostCenterFieldInfos(estimate?: Estimate): Array<FieldInfo> {
        let templates = estimate ? estimate.estimateFieldInfoTemplates.get(CostCenter.typeId) : EstimateFieldsLoader.getDefaultTemplateFields(CostCenter.typeId);
        return this.getFieldInfosFromTemplate(templates);
    }

    static getFormulaFieldInfos(estimate?: Estimate): Array<FieldInfo> {
        let templates = estimate ? estimate.estimateFieldInfoTemplates.get(Formula.typeId) : EstimateFieldsLoader.getDefaultTemplateFields(Formula.typeId);
        return this.getFieldInfosFromTemplate(templates);
    }

    static getFormulaVariableFieldInfos(estimate?: Estimate): Array<FieldInfo> {
        let templates = estimate ? estimate.estimateFieldInfoTemplates.get(FormulaVariable.typeId) : EstimateFieldsLoader.getDefaultTemplateFields(FormulaVariable.typeId);
        return this.getFieldInfosFromTemplate(templates);
    }

    static getFormulaVariableChoiceFieldInfos(estimate?: Estimate): Array<FieldInfo> {
        let templates = estimate ? estimate.estimateFieldInfoTemplates.get(FormulaVariableChoice.typeId) : EstimateFieldsLoader.getDefaultTemplateFields(FormulaVariableChoice.typeId);
        return this.getFieldInfosFromTemplate(templates);
    }

    static getCostItemFieldInfos(estimate?: Estimate, costType?: CostType): Array<FieldInfo> {
        let fields: FieldInfo[] = [];
        // TODO: cpomplete

        return fields;
    }

static getUnitOfMeasureFieldInfos(): Array<FieldInfo> {
        let templates = EstimateFieldsLoader.getDefaultTemplateFields(UnitOfMeasure.typeId);
        return this.getFieldInfosFromTemplate(templates);
    }

    static getUnitTypeFieldInfos(): Array<FieldInfo> {
        let templates = EstimateFieldsLoader.getDefaultTemplateFields(UnitType.typeId);
        return this.getFieldInfosFromTemplate(templates);
    }
    */

    // static getFieldInfosFromTemplate(templatefields: Array<TemplateFieldInfo> | undefined): Array<FieldInfo> {
    //     let fields: FieldInfo[] = [];

    //     if (templatefields == undefined)
    //         return fields;

    //     for (let templatefield of templatefields) {
    //         if (!templatefield.templateTableTypeId) {
    //             let field = new FieldInfo(templatefield.fieldInfo.fieldName,
    //                 templatefield.fieldInfo.fieldDisplayName,
    //                 templatefield.fieldInfo.dataType,
    //                 templatefield.fieldInfo.align,
    //                 templatefield.fieldInfo.width,
    //                 templatefield.fieldInfo.format);
    //             fields.push(field);
    //         }
    //     }

    //     return fields;
    // }
}

