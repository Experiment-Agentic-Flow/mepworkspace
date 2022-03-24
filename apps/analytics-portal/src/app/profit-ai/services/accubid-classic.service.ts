import { Injectable } from '@angular/core';
import { ClassicJobInfoItem } from '../models/classic-job-info-item';
import { ClassicExtensionItem } from '../models/classic-extension-item';
import { ClassicBreakdownItem } from '../models/classic-breakdown-item';
import { ClassicDirectLaborItem } from '../models/classic-direct-labor-item';
import { ClassicEquipmentItem } from '../models/classic-equipment-item';
import { ClassicFinalPricingItem } from '../models/classic-final-pricing-item';
import { ClassicGeneralExpensesItem } from '../models/classic-general-expenses-item';
import { ClassicIncidentalLaborItem } from '../models/classic-incidental-labor-item';
import { ClassicIndirectLaborItem } from '../models/classic-indirect-labor-item';
import { ClassicKeyIndicatorsItem } from '../models/classic-key-indicators-item';
import { ClassicLaborEscalationItem } from '../models/classic-labor-escalation-item';
import { ClassicLaborFactoringItem } from '../models/classic-labor-factoring-item';
import { ClassicQuotedMaterialsItem } from '../models/classic-quoted-materials-item';
import { ClassicSubcontractorsItem } from '../models/classic-subcontractors-item';
import { ClassicUploadSection } from '../models/classic-upload-section';
import { ClassicUpload } from '../models/classic-upload';
import { EstimateRequest } from '../models/estimate-request';
import { InterpreterMode } from '../models/interpreter-mode';
import * as moment from 'moment';

@Injectable({
  providedIn: 'root',
})
export class AccubidClassicService {
  constructor() {}

  public getClassicJobInfoItem(array: string[]): ClassicJobInfoItem {
    if (array.length < 39) {
      return null;
    }

    const result = new ClassicJobInfoItem();
    result.jobName = array[0];
    result.jobNumber = array[1];
    result.jobCategory = array[3];
    result.estimator = array[4];
    result.telephone = array[5];
    result.cellphone = array[6];
    result.fax = array[7];
    result.email = array[8];
    result.bidDueDate = array[9];
    result.jaNumber = array[10];
    result.jaSiteName = array[11];
    result.jaAddress1 = array[12];
    result.jaAddress2 = array[13];
    result.jaCity = array[14];
    result.jaState = array[15];
    result.jaCountry = array[16];
    result.jaZip = array[17];
    result.jaTelephone = array[18];
    result.jaCellphone = array[19];
    result.jaFax = array[20];
    result.jaContact = array[21];
    result.jaEmail = array[22];
    result.caNumber = array[23];
    result.caSiteName = array[24];
    result.caAddress1 = array[25];
    result.caAddress2 = array[26];
    result.caCity = array[27];
    result.caState = array[28];
    result.caCountry = array[29];
    result.caZip = array[30];
    result.caTelephone = array[31];
    result.caCellphone = array[32];
    result.caFax = array[33];
    result.caContact = array[34];
    result.caEmail = array[35];
    result.startingDate = array[36];
    result.completionDate = array[37];
    result.duration = array[38];

    return result;
  }

  public getClassicExtensionItem(array: string[]): ClassicExtensionItem {
    if (array.length < 35) {
      return null;
    }

    const result = new ClassicExtensionItem();
    result.description = array[0];
    result.quantity = array[1];
    result.date = array[2];
    result.tradePrice = array[3];
    result.priceUnit = array[4];
    result.discPercent = array[5];
    result.linkPrice = array[6];
    result.costAdjPercent = array[7];
    result.netCost = array[8];
    result.dbLabor = array[9];
    result.labor = array[10];
    result.laborUnit = array[11];
    result.labAdjPercent = array[12];
    result.totalMaterial = array[13];
    result.totalHours = array[14];
    result.materialCondition = array[15];
    result.laborCondition = array[16];
    result.weight = array[17];
    result.weightUnit = array[18];
    result.totalWeight = array[19];
    result.manufacturerName = array[20];
    result.catalogNumber = array[21];
    result.priceCode = array[22];
    result.reference = array[23];
    result.supplierName = array[24];
    result.supplierCode = array[25];
    result.sortCode1 = array[26];
    result.sortCode2 = array[27];
    result.sortCode3 = array[28];
    result.sortCode4 = array[29];
    result.sortCode5 = array[30];
    result.sortCode6 = array[31];
    result.sortCode7 = array[32];
    result.sortCode8 = array[33];
    result.quickTakeoffCode = array[34];

    return result;
  }

  public getClassicBreakdownItem(array: string[]): ClassicBreakdownItem {
    if (array.length < 32) {
      return null;
    }

    const result = new ClassicBreakdownItem();
    result.job = array[0];
    result.dbMaterial = array[1];
    result.qtdMatExt = array[2];
    result.qtdMaterial = array[3];
    result.totalMaterial = array[4];
    result.directHrs = array[5];
    result.directLaborDollars = array[6];
    result.incLaborHrs = array[7];
    result.incLaborDollars = array[8];
    result.laborFacHrs = array[9];
    result.laborFacDollars = array[10];
    result.laborEscDollars = array[11];
    result.indirectHrs = array[12];
    result.indirectLaborDollars = array[13];
    result.totalHrs = array[14];
    result.totalLaborDollars = array[15];
    result.subs = array[16];
    result.generalExpenses = array[17];
    result.equipment = array[18];
    result.overhead = array[19];
    result.markup = array[20];
    result.definedAdj = array[21];
    result.total = array[22];
    result.area = array[23];
    result.dbMtlDollarsArea = array[24];
    result.qtdMtlDollarsArea = array[25];
    result.totalMtlDollarsArea = array[26];
    result.laborDollarsArea = array[27];
    result.totalDollarsArea = array[28];
    result.directHrsArea = array[29];
    result.indHrsArea = array[30];
    result.totalHrsArea = array[31];

    return result;
  }

  public getClassicDirectLaborItem(array: string[]): ClassicDirectLaborItem {
    if (array.length < 13) {
      return null;
    }

    const result = new ClassicDirectLaborItem();
    result.laborType = array[0];
    result.crew = array[1];
    result.hours = array[2];
    result.rateDollars = array[3];
    result.subTotal = array[4];
    result.brdnPercent = array[5];
    result.frngDollars = array[6];
    result.brdnTot = array[7];
    result.frngTot = array[8];
    result.total = array[9];
    result.fullRate = array[10];
    result.code = array[11];
    result.type = array[12];

    return result;
  }

  public getClassicEquipmentItem(array: string[]): ClassicEquipmentItem {
    if (array.length < 14) {
      return null;
    }

    const result = new ClassicEquipmentItem();
    result.equipment = array[0];
    result.alarm = array[1];
    result.quantity = array[2];
    result.field = array[3];
    result.duration = array[4];
    result.costUnit = array[5];
    result.totalCost = array[6];
    result.taxPercentage = array[7];
    result.overheadPercentage = array[8];
    result.markupPercentage = array[9];
    result.total = array[10];
    result.notes = array[11];
    result.code = array[12];
    result.type = array[13];

    return result;
  }

  public getClassicFinalPricingItem(array: string[]): ClassicFinalPricingItem {
    if (array.length < 9) {
      return null;
    }

    const result = new ClassicFinalPricingItem();
    result.finalPricing = array[0];
    result.calculatedPercentage = array[1];
    result.calculatedDollars = array[2];
    result.variancePercentage = array[3];
    result.modifiedDollars = array[4];
    result.modifiedPercentage = array[5];
    result.percentageFinalPrice = array[6];
    result.alarm = array[7];
    result.code = array[8];

    return result;
  }

  public getClassicGeneralExpensesItem(array: string[]): ClassicGeneralExpensesItem {
    if (array.length < 14) {
      return null;
    }

    const result = new ClassicGeneralExpensesItem();
    result.generalExpenses = array[0];
    result.alarm = array[1];
    result.quantity = array[2];
    result.field = array[3];
    result.duration = array[4];
    result.costUnit = array[5];
    result.totalCost = array[6];
    result.taxPercentage = array[7];
    result.overheadPercentage = array[8];
    result.markupPercentage = array[9];
    result.total = array[10];
    result.notes = array[11];
    result.code = array[12];
    result.type = array[13];

    return result;
  }

  public getClassicIncidentalLaborItem(array: string[]): ClassicIncidentalLaborItem {
    if (array.length < 12) {
      return null;
    }

    const result = new ClassicIncidentalLaborItem();
    result.incidentalLabor = array[0];
    result.hours = array[1];
    result.rateDollars = array[2];
    result.subTotal = array[3];
    result.brdnPercentage = array[4];
    result.frngDollars = array[5];
    result.brdnTot = array[6];
    result.frngTot = array[7];
    result.total = array[8];
    result.fullRate = array[9];
    result.code = array[10];
    result.type = array[11];

    return result;
  }

  public getClassicIndirectLaborItem(array: string[]): ClassicIndirectLaborItem {
    if (array.length < 13) {
      return null;
    }

    const result = new ClassicIndirectLaborItem();
    result.indrectLabor = array[0];
    result.labPercentage = array[1];
    result.hours = array[2];
    result.rateDollars = array[3];
    result.subTotal = array[4];
    result.brdnPercentage = array[5];
    result.frngDollars = array[6];
    result.brdnTot = array[7];
    result.frngTot = array[8];
    result.total = array[9];
    result.fullRate = array[10];
    result.code = array[11];
    result.type = array[12];

    return result;
  }

  public getClassicKeyIndicatorsItem(array: string[]): ClassicKeyIndicatorsItem {
    if (array.length < 3) {
      return null;
    }

    const result = new ClassicKeyIndicatorsItem();
    result.keyIndicators = array[0];
    result.value = array[1];
    result.percentage = array[2];

    return result;
  }

  public getClassicLaborEscalationItem(array: string[]): ClassicLaborEscalationItem {
    if (array.length < 10) {
      return null;
    }

    const result = new ClassicLaborEscalationItem();
    result.escalationPeriod = array[0];
    result.description = array[1];
    result.percentageOfContract = array[2];
    result.laborHours = array[3];
    result.escalationPercentage = array[4];
    result.escalationDollars = array[5];
    result.financingPercentage = array[6];
    result.total = array[7];
    result.code = array[8];
    result.type = array[9];

    return result;
  }

  public getClassicLaborFactoringItem(array: string[]): ClassicLaborFactoringItem {
    if (array.length < 14) {
      return null;
    }

    const result = new ClassicLaborFactoringItem();
    result.laborFactoring = array[0];
    result.factor = array[1];
    result.percentageofDirectHrs = array[2];
    result.hours = array[3];
    result.rateDollars = array[4];
    result.subTotal = array[5];
    result.brdnPercentage = array[6];
    result.frngDollars = array[7];
    result.brdnTot = array[8];
    result.frngTot = array[9];
    result.total = array[10];
    result.fullRate = array[11];
    result.code = array[12];
    result.type = array[13];

    return result;
  }

  public getClassicQuotedMaterialsItem(array: string[]): ClassicQuotedMaterialsItem {
    if (array.length < 10) {
      return null;
    }

    const result = new ClassicQuotedMaterialsItem();
    result.quotedMaterials = array[0];
    result.alarm = array[1];
    result.cost = array[2];
    result.adjustmentPercentage = array[3];
    result.adjustmentDollars = array[4];
    result.adjCost = array[5];
    result.vendor = array[6];
    result.notes = array[7];
    result.code = array[8];
    result.type = array[9];

    return result;
  }

  public getClassicSubcontractorsItem(array: string[]): ClassicSubcontractorsItem {
    if (array.length < 14) {
      return null;
    }

    const result = new ClassicSubcontractorsItem();
    result.subcontractors = array[0];
    result.alarm = array[1];
    result.cost = array[2];
    result.adjustmentPercentage = array[3];
    result.adjustmentDollars = array[4];
    result.adjCost = array[5];
    result.taxPercentage = array[6];
    result.overheadPercentage = array[7];
    result.markupPercentage = array[8];
    result.total = array[9];
    result.vendor = array[10];
    result.notes = array[11];
    result.code = array[12];
    result.type = array[13];

    return result;
  }

  public getClassicUploadSection(cellText: string, defaultSection: ClassicUploadSection): ClassicUploadSection {
    let result = defaultSection;

    switch (cellText) {
      case 'Job':
        result = ClassicUploadSection.breakdown;
        break;

      case 'Labor Type':
        result = ClassicUploadSection.directLabor;
        break;

      case 'Equipment':
        result = ClassicUploadSection.equipment;
        break;

      case 'Description':
        result = ClassicUploadSection.extension;
        break;

      case 'Final Pricing':
        result = ClassicUploadSection.finalPricing;
        break;

      case 'General Expenses':
        result = ClassicUploadSection.generalExpenses;
        break;

      case 'Incidental Labor':
        result = ClassicUploadSection.incidentalLabor;
        break;

      case 'Indirect Labor':
        result = ClassicUploadSection.indirectLabor;
        break;

      case 'Job Name':
        result = ClassicUploadSection.jobInfo;
        break;

      case 'Key Indicators':
        result = ClassicUploadSection.keyIndicators;
        break;

      case 'Escalation Period':
        result = ClassicUploadSection.laborEscalation;
        break;

      case 'Labor Factoring':
        result = ClassicUploadSection.laborFactoring;
        break;

      case 'Quoted Materials':
        result = ClassicUploadSection.quotedMaterials;
        break;

      case 'Subcontractors':
        result = ClassicUploadSection.subcontractors;
        break;
    }

    return result;
  }

  public insertData(array: string[], payload: ClassicUpload, section: ClassicUploadSection): void {
    let item: any = null;
    switch (section) {
      case ClassicUploadSection.breakdown:
        item = this.getClassicBreakdownItem(array);
        if (item) {
          payload.breakdown.push(item);
        }
        break;

      case ClassicUploadSection.directLabor:
        item = this.getClassicDirectLaborItem(array);
        if (item) {
          payload.directLabor.push(item);
        }
        break;

      case ClassicUploadSection.equipment:
        item = this.getClassicEquipmentItem(array);
        if (item) {
          payload.equipment.push(item);
        }
        break;

      case ClassicUploadSection.extension:
        item = this.getClassicExtensionItem(array);
        if (item) {
          payload.extension.push(item);
        }
        break;

      case ClassicUploadSection.finalPricing:
        item = this.getClassicFinalPricingItem(array);
        if (item) {
          payload.finalPricing.push(item);
        }
        break;

      case ClassicUploadSection.generalExpenses:
        item = this.getClassicGeneralExpensesItem(array);
        if (item) {
          payload.generalExpenses.push(item);
        }
        break;

      case ClassicUploadSection.incidentalLabor:
        item = this.getClassicIncidentalLaborItem(array);
        if (item) {
          payload.incidentalLabor.push(item);
        }
        break;

      case ClassicUploadSection.indirectLabor:
        item = this.getClassicIndirectLaborItem(array);
        if (item) {
          payload.indirectLabor.push(item);
        }
        break;

      case ClassicUploadSection.jobInfo:
        item = this.getClassicJobInfoItem(array);
        if (item) {
          payload.jobInfo.push(item);
        }
        break;

      case ClassicUploadSection.keyIndicators:
        item = this.getClassicKeyIndicatorsItem(array);
        if (item) {
          payload.keyIndicators.push(item);
        }
        break;

      case ClassicUploadSection.laborEscalation:
        item = this.getClassicLaborEscalationItem(array);
        if (item) {
          payload.laborEscalation.push(item);
        }
        break;

      case ClassicUploadSection.laborFactoring:
        item = this.getClassicLaborFactoringItem(array);
        if (item) {
          payload.laborFactoring.push(item);
        }
        break;

      case ClassicUploadSection.quotedMaterials:
        item = this.getClassicQuotedMaterialsItem(array);
        if (item) {
          payload.quotedMaterials.push(item);
        }
        break;

      case ClassicUploadSection.subcontractors:
        item = this.getClassicSubcontractorsItem(array);
        if (item) {
          payload.subcontractors.push(item);
        }
        break;
    }
  }

  public getEstimateRequest(payload: ClassicUpload, customerId: number): EstimateRequest {
    const result = new EstimateRequest();

    result.customerId = customerId;
    result.estimatedCost = Number.parseFloat(
      payload.keyIndicators.filter((x) => x.keyIndicators === 'Net Cost')[0]?.value
    );
    result.estimatedLaborCost = Number.parseFloat(
      payload.keyIndicators.filter((x) => x.keyIndicators === 'Labor Total')[0]?.value
    );
    result.estimatedMaterialCost = Number.parseFloat(
      payload.keyIndicators.filter((x) => x.keyIndicators === 'Material Total')[0]?.value
    );
    result.jobDescription = payload.jobInfo[0]?.jobName;
    result.contractAmt = Number.parseFloat(
      payload.keyIndicators.filter((x) => x.keyIndicators === 'Final Price')[0]?.value
    );
    result.payload = JSON.stringify(payload);
    result.payloadType = InterpreterMode[InterpreterMode.accubidClassic];
    result.jobLocation = payload.jobInfo[0]?.jaState;

    return result;
  }
}
