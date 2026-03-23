import { DataType, ValueToText } from  "@hcworkspace/ecui/utils-common-model";
import { FieldValueRec, FieldValueGetter } from  "@hcworkspace/ecui/utils-common";
import { FieldUtils } from  "@hcworkspace/ecui/utils-common";
import { FieldInfo, TemplateFieldInfo } from  '@hcworkspace/ecui/utils-common-model';
import { EstimateFieldInfoTemplates } from './EstimateFieldInfoTemplates';
import { TypeId } from './TypeId'
import { TranslocoService } from '@jsverse/transloco';
import { WbsType } from './WbsType';
import { EstimateItem } from './EstimateItem';
import { CostType } from './CostType';
import { CostCategory } from '@hcworkspace/ecui/shared/cost-types/model';
import { MarkupCalcType, TotalsPageItem, TotalsPageItemType } from "./totalspageitem";

export class EstimateFieldsLoader {

    // Callers, incl. mocks, set it up
    static translation:TranslocoService;

    static translateValueToTextMap(fieldInfo: FieldInfo, translation: TranslocoService) {
        if (fieldInfo.valueToTextMap) {
            fieldInfo.valueToTextMap.forEach(elem => { 
                if (elem.translationKey) 
                    elem.text = translation.translate(elem.translationKey);
            });
        }
    }

    static getAddField(fieldTemplate: TemplateFieldInfo, record: object): boolean {
        let addField = true;
        if (fieldTemplate.templateTestProperty) {
            // templateTestProperty is either string or function
            if (typeof fieldTemplate.templateTestProperty === "string")
                addField = record[fieldTemplate.templateTestProperty];
            else
                addField = fieldTemplate.templateTestProperty(record);
        }
        return addField;
    }

    static doFieldInfo(fieldInfo: FieldInfo, translocoService: TranslocoService, record?: object) {
        if (fieldInfo.fieldName.startsWith(EstimateItem.nameof("costItemsByCode"))) {
            if (fieldInfo.fieldName.endsWith("conversionUnit")) {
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

    // this can be used for any type that can be displayed on a grid
    static getRowNumberFieldInfo(translocoService: TranslocoService): FieldInfo {
      const fieldInfo = FieldInfo.clone(EstimateFieldInfoTemplates.templateFieldRowNumber.fieldInfo);
      fieldInfo.fieldDisplayName = translocoService.translate("fieldDisplayNames.rowNumber");      
      return fieldInfo;
    }

    // Build an array of fieldinfos that represent all available estimateItem fieldInfos for this estimate.  This means
    // we will iterate through all the WbsTypes and all the CostTypes and expand out from the templates.  So there will be a
    // template for the WsbItem "name" field.  We will generate fields called Minor Section Name, Major Section Name, Division Name,
    // Location Name, etc. based on the fact that there is a Minor Section WBS and a Major Section WBS, etc. associated with this estimate.
    static getEstimateItemFieldInfos(translocoService: TranslocoService, templates: TemplateFieldInfo[], costTypes?: object[], wbsTypes?: object[]): FieldInfo[] {
        const fieldInfos: FieldInfo[] = [];

        if (templates === undefined)
            return fieldInfos;
        
        fieldInfos.push(EstimateFieldsLoader.getRowNumberFieldInfo(translocoService));

        for (const fieldTemplate of templates) {

            if (!fieldTemplate.templateTableTypeId) {
                const fieldInfo = FieldInfo.clone(fieldTemplate.fieldInfo);
                EstimateFieldsLoader.translateValueToTextMap(fieldInfo, translocoService);

                const fieldDisplayName = EstimateFieldInfoTemplates.translateDisplayNames(TypeId.EstimateItem, translocoService, fieldTemplate.fieldInfo.fieldName, costTypes);
                if (fieldDisplayName)
                    fieldInfo.fieldDisplayName = fieldDisplayName;
                fieldInfos.push(fieldInfo);
            } else if (costTypes || wbsTypes) {
                let records: object[] | undefined;
                if (fieldTemplate.templateTableTypeId === TypeId.CostType) {
                    records = costTypes;
                } else if (fieldTemplate.templateTableTypeId === TypeId.WbsType) {
                    records = wbsTypes; // do this filtering before sending wbsTypes => .filter(wt => wt.isOnline);
                }

                if (records) {
                    for (const record of records) {
                        let addField = EstimateFieldsLoader.getAddField(fieldTemplate, record);

                        if (addField) {
                            const fieldInfo = FieldInfo.clone(fieldTemplate.fieldInfo);
                            EstimateFieldsLoader.translateValueToTextMap(fieldInfo, translocoService);

                            let fieldDisplayName = EstimateFieldInfoTemplates.translateDisplayNames(TypeId.EstimateItem, translocoService, fieldTemplate.fieldInfo.fieldName, record);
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

        fieldInfos.push(EstimateFieldsLoader.getRowNumberFieldInfo(translocoService));

        if (ifields) {
            for (const ifield of ifields) {
                if (!ifield.templateTableTypeId) {
                    const fieldInfo = FieldInfo.clone(ifield.fieldInfo);
                    EstimateFieldsLoader.translateValueToTextMap(fieldInfo, translocoService);
        
                    const fieldDisplayName = EstimateFieldInfoTemplates.translateDisplayNames(TypeId.TotalsPageRowItem, translocoService, ifield.fieldInfo.fieldName);
                    if (fieldDisplayName)
                        fieldInfo.fieldDisplayName = fieldDisplayName;
                    fieldInfos.push(fieldInfo);
                } else if (costTypes) {
                    let records: object[] | undefined;
                    if (ifield.templateTableTypeId === TypeId.CostType) {
                        records = costTypes;
                    } 
    
                    if (records) {
                        for (const record of records) {
                            let addField = EstimateFieldsLoader.getAddField(ifield, record);
    
                            if (addField) {
                                const fieldInfo = FieldInfo.clone(ifield.fieldInfo);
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

      fieldInfos.push(EstimateFieldsLoader.getRowNumberFieldInfo(translocoService));

      if (ifields) {
          for (const ifield of ifields) {
            const fieldInfo = FieldInfo.clone(ifield.fieldInfo);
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
            const fieldInfo = FieldInfo.clone(ifield.fieldInfo);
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
              const fieldInfo = FieldInfo.clone(ifield.fieldInfo);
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
}

