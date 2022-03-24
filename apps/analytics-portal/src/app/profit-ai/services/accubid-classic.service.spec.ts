import { TestBed } from '@angular/core/testing';

import { AccubidClassicService } from './accubid-classic.service';
import { ClassicUploadSection } from '../models/classic-upload-section';
import { ClassicUpload } from '../models/classic-upload';
import { ClassicKeyIndicatorsItem } from '../models/classic-key-indicators-item';

describe('AccubidClassicService', () => {
  let service: AccubidClassicService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AccubidClassicService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should getClassicJobInfoItem as expected', () => {
    const array = [
      '1',
      '2',
      '3',
      '4',
      '5',
      '6',
      '7',
      '8',
      '9',
      '10',
      '11',
      '12',
      '13',
      '14',
      '15',
      '16',
      '17',
      '18',
      '19',
      '20',
      '21',
      '22',
      '23',
      '24',
      '25',
      '26',
      '27',
      '28',
      '29',
      '30',
      '31',
      '32',
      '33',
      '34',
      '35',
      '36',
      '37',
      '38',
      '39',
    ];

    const result = service.getClassicJobInfoItem(array);

    expect(result.jobName).toEqual(array[0]);
    expect(result.jobNumber).toEqual(array[1]);
    expect(result.jobCategory).toEqual(array[3]);
    expect(result.estimator).toEqual(array[4]);
    expect(result.telephone).toEqual(array[5]);
    expect(result.cellphone).toEqual(array[6]);
    expect(result.fax).toEqual(array[7]);
    expect(result.email).toEqual(array[8]);
    expect(result.bidDueDate).toEqual(array[9]);
    expect(result.jaNumber).toEqual(array[10]);
    expect(result.jaSiteName).toEqual(array[11]);
    expect(result.jaAddress1).toEqual(array[12]);
    expect(result.jaAddress2).toEqual(array[13]);
    expect(result.jaCity).toEqual(array[14]);
    expect(result.jaState).toEqual(array[15]);
    expect(result.jaCountry).toEqual(array[16]);
    expect(result.jaZip).toEqual(array[17]);
    expect(result.jaTelephone).toEqual(array[18]);
    expect(result.jaCellphone).toEqual(array[19]);
    expect(result.jaFax).toEqual(array[20]);
    expect(result.jaContact).toEqual(array[21]);
    expect(result.jaEmail).toEqual(array[22]);
    expect(result.caNumber).toEqual(array[23]);
    expect(result.caSiteName).toEqual(array[24]);
    expect(result.caAddress1).toEqual(array[25]);
    expect(result.caAddress2).toEqual(array[26]);
    expect(result.caCity).toEqual(array[27]);
    expect(result.caState).toEqual(array[28]);
    expect(result.caCountry).toEqual(array[29]);
    expect(result.caZip).toEqual(array[30]);
    expect(result.caTelephone).toEqual(array[31]);
    expect(result.caCellphone).toEqual(array[32]);
    expect(result.caFax).toEqual(array[33]);
    expect(result.caContact).toEqual(array[34]);
    expect(result.caEmail).toEqual(array[35]);
    expect(result.startingDate).toEqual(array[36]);
    expect(result.completionDate).toEqual(array[37]);
    expect(result.duration).toEqual(array[38]);
  });

  it('should return null from getClassicJobInfoItem when input array is too small', () => {
    const array = [
      '1',
      '2',
      '3',
      '4',
      '5',
      '6',
      '7',
      '8',
      '9',
      '10',
      '11',
      '12',
      '13',
      '14',
      '15',
      '16',
      '17',
      '18',
      '19',
      '20',
      '21',
      '22',
      '23',
      '24',
      '25',
      '26',
      '27',
      '28',
      '29',
      '30',
      '31',
      '32',
      '33',
      '34',
      '35',
      '36',
      '37',
      '38',
    ];

    const result = service.getClassicJobInfoItem(array);

    expect(result).toBeNull();
  });

  it('should getClassicExtensionItem as expected', () => {
    const array = [
      '1',
      '2',
      '3',
      '4',
      '5',
      '6',
      '7',
      '8',
      '9',
      '10',
      '11',
      '12',
      '13',
      '14',
      '15',
      '16',
      '17',
      '18',
      '19',
      '20',
      '21',
      '22',
      '23',
      '24',
      '25',
      '26',
      '27',
      '28',
      '29',
      '30',
      '31',
      '32',
      '33',
      '34',
      '35',
    ];

    const result = service.getClassicExtensionItem(array);

    expect(result.description).toEqual(array[0]);
    expect(result.quantity).toEqual(array[1]);
    expect(result.date).toEqual(array[2]);
    expect(result.tradePrice).toEqual(array[3]);
    expect(result.priceUnit).toEqual(array[4]);
    expect(result.discPercent).toEqual(array[5]);
    expect(result.linkPrice).toEqual(array[6]);
    expect(result.costAdjPercent).toEqual(array[7]);
    expect(result.netCost).toEqual(array[8]);
    expect(result.dbLabor).toEqual(array[9]);
    expect(result.labor).toEqual(array[10]);
    expect(result.laborUnit).toEqual(array[11]);
    expect(result.labAdjPercent).toEqual(array[12]);
    expect(result.totalMaterial).toEqual(array[13]);
    expect(result.totalHours).toEqual(array[14]);
    expect(result.materialCondition).toEqual(array[15]);
    expect(result.laborCondition).toEqual(array[16]);
    expect(result.weight).toEqual(array[17]);
    expect(result.weightUnit).toEqual(array[18]);
    expect(result.totalWeight).toEqual(array[19]);
    expect(result.manufacturerName).toEqual(array[20]);
    expect(result.catalogNumber).toEqual(array[21]);
    expect(result.priceCode).toEqual(array[22]);
    expect(result.reference).toEqual(array[23]);
    expect(result.supplierName).toEqual(array[24]);
    expect(result.supplierCode).toEqual(array[25]);
    expect(result.sortCode1).toEqual(array[26]);
    expect(result.sortCode2).toEqual(array[27]);
    expect(result.sortCode3).toEqual(array[28]);
    expect(result.sortCode4).toEqual(array[29]);
    expect(result.sortCode5).toEqual(array[30]);
    expect(result.sortCode6).toEqual(array[31]);
    expect(result.sortCode7).toEqual(array[32]);
    expect(result.sortCode8).toEqual(array[33]);
    expect(result.quickTakeoffCode).toEqual(array[34]);
  });

  it('should return null from getClassicExtensionItem when input array is too small', () => {
    const array = [
      '1',
      '2',
      '3',
      '4',
      '5',
      '6',
      '7',
      '8',
      '9',
      '10',
      '11',
      '12',
      '13',
      '14',
      '15',
      '16',
      '17',
      '18',
      '19',
      '20',
      '21',
      '22',
      '23',
      '24',
      '25',
      '26',
      '27',
      '28',
      '29',
      '30',
      '31',
      '32',
      '33',
      '34',
    ];

    const result = service.getClassicExtensionItem(array);

    expect(result).toBeNull();
  });

  it('should getClassicBreakdownItem as expected', () => {
    const array = [
      '1',
      '2',
      '3',
      '4',
      '5',
      '6',
      '7',
      '8',
      '9',
      '10',
      '11',
      '12',
      '13',
      '14',
      '15',
      '16',
      '17',
      '18',
      '19',
      '20',
      '21',
      '22',
      '23',
      '24',
      '25',
      '26',
      '27',
      '28',
      '29',
      '30',
      '31',
      '32',
    ];

    const result = service.getClassicBreakdownItem(array);

    expect(result.job).toEqual(array[0]);
    expect(result.dbMaterial).toEqual(array[1]);
    expect(result.qtdMatExt).toEqual(array[2]);
    expect(result.qtdMaterial).toEqual(array[3]);
    expect(result.totalMaterial).toEqual(array[4]);
    expect(result.directHrs).toEqual(array[5]);
    expect(result.directLaborDollars).toEqual(array[6]);
    expect(result.incLaborHrs).toEqual(array[7]);
    expect(result.incLaborDollars).toEqual(array[8]);
    expect(result.laborFacHrs).toEqual(array[9]);
    expect(result.laborFacDollars).toEqual(array[10]);
    expect(result.laborEscDollars).toEqual(array[11]);
    expect(result.indirectHrs).toEqual(array[12]);
    expect(result.indirectLaborDollars).toEqual(array[13]);
    expect(result.totalHrs).toEqual(array[14]);
    expect(result.totalLaborDollars).toEqual(array[15]);
    expect(result.subs).toEqual(array[16]);
    expect(result.generalExpenses).toEqual(array[17]);
    expect(result.equipment).toEqual(array[18]);
    expect(result.overhead).toEqual(array[19]);
    expect(result.markup).toEqual(array[20]);
    expect(result.definedAdj).toEqual(array[21]);
    expect(result.total).toEqual(array[22]);
    expect(result.area).toEqual(array[23]);
    expect(result.dbMtlDollarsArea).toEqual(array[24]);
    expect(result.qtdMtlDollarsArea).toEqual(array[25]);
    expect(result.totalMtlDollarsArea).toEqual(array[26]);
    expect(result.laborDollarsArea).toEqual(array[27]);
    expect(result.totalDollarsArea).toEqual(array[28]);
    expect(result.directHrsArea).toEqual(array[29]);
    expect(result.indHrsArea).toEqual(array[30]);
    expect(result.totalHrsArea).toEqual(array[31]);
  });

  it('should return null from getClassicBreakdownItem when input array is too small', () => {
    const array = [
      '1',
      '2',
      '3',
      '4',
      '5',
      '6',
      '7',
      '8',
      '9',
      '10',
      '11',
      '12',
      '13',
      '14',
      '15',
      '16',
      '17',
      '18',
      '19',
      '20',
      '21',
      '22',
      '23',
      '24',
      '25',
      '26',
      '27',
      '28',
      '29',
      '30',
      '31',
    ];

    const result = service.getClassicBreakdownItem(array);

    expect(result).toBeNull();
  });

  it('should getClassicDirectLaborItem as expected', () => {
    const array = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13'];

    const result = service.getClassicDirectLaborItem(array);

    expect(result.laborType).toEqual(array[0]);
    expect(result.crew).toEqual(array[1]);
    expect(result.hours).toEqual(array[2]);
    expect(result.rateDollars).toEqual(array[3]);
    expect(result.subTotal).toEqual(array[4]);
    expect(result.brdnPercent).toEqual(array[5]);
    expect(result.frngDollars).toEqual(array[6]);
    expect(result.brdnTot).toEqual(array[7]);
    expect(result.frngTot).toEqual(array[8]);
    expect(result.total).toEqual(array[9]);
    expect(result.fullRate).toEqual(array[10]);
    expect(result.code).toEqual(array[11]);
    expect(result.type).toEqual(array[12]);
  });

  it('should return null from getClassicDirectLaborItem when input array is too small', () => {
    const array = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'];

    const result = service.getClassicDirectLaborItem(array);

    expect(result).toBeNull();
  });

  it('should getClassicEquipmentItem as expected', () => {
    const array = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14'];

    const result = service.getClassicEquipmentItem(array);

    expect(result.equipment).toEqual(array[0]);
    expect(result.alarm).toEqual(array[1]);
    expect(result.quantity).toEqual(array[2]);
    expect(result.field).toEqual(array[3]);
    expect(result.duration).toEqual(array[4]);
    expect(result.costUnit).toEqual(array[5]);
    expect(result.totalCost).toEqual(array[6]);
    expect(result.taxPercentage).toEqual(array[7]);
    expect(result.overheadPercentage).toEqual(array[8]);
    expect(result.markupPercentage).toEqual(array[9]);
    expect(result.total).toEqual(array[10]);
    expect(result.notes).toEqual(array[11]);
    expect(result.code).toEqual(array[12]);
    expect(result.type).toEqual(array[13]);
  });

  it('should return null from getClassicEquipmentItem when input array is too small', () => {
    const array = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13'];

    const result = service.getClassicEquipmentItem(array);

    expect(result).toBeNull();
  });

  it('should getClassicFinalPricingItem as expected', () => {
    const array = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

    const result = service.getClassicFinalPricingItem(array);

    expect(result.finalPricing).toEqual(array[0]);
    expect(result.calculatedPercentage).toEqual(array[1]);
    expect(result.calculatedDollars).toEqual(array[2]);
    expect(result.variancePercentage).toEqual(array[3]);
    expect(result.modifiedDollars).toEqual(array[4]);
    expect(result.modifiedPercentage).toEqual(array[5]);
    expect(result.percentageFinalPrice).toEqual(array[6]);
    expect(result.alarm).toEqual(array[7]);
    expect(result.code).toEqual(array[8]);
  });

  it('should return null from getClassicFinalPricingItem when input array is too small', () => {
    const array = ['1', '2', '3', '4', '5', '6', '7', '8'];

    const result = service.getClassicFinalPricingItem(array);

    expect(result).toBeNull();
  });

  it('should getClassicGeneralExpensesItem as expected', () => {
    const array = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14'];

    const result = service.getClassicGeneralExpensesItem(array);

    expect(result.generalExpenses).toEqual(array[0]);
    expect(result.alarm).toEqual(array[1]);
    expect(result.quantity).toEqual(array[2]);
    expect(result.field).toEqual(array[3]);
    expect(result.duration).toEqual(array[4]);
    expect(result.costUnit).toEqual(array[5]);
    expect(result.totalCost).toEqual(array[6]);
    expect(result.taxPercentage).toEqual(array[7]);
    expect(result.overheadPercentage).toEqual(array[8]);
    expect(result.markupPercentage).toEqual(array[9]);
    expect(result.total).toEqual(array[10]);
    expect(result.notes).toEqual(array[11]);
    expect(result.code).toEqual(array[12]);
    expect(result.type).toEqual(array[13]);
  });

  it('should return null from getClassicGeneralExpensesItem when input array is too small', () => {
    const array = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13'];

    const result = service.getClassicGeneralExpensesItem(array);

    expect(result).toBeNull();
  });

  it('should getClassicIncidentalLaborItem as expected', () => {
    const array = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'];

    const result = service.getClassicIncidentalLaborItem(array);

    expect(result.incidentalLabor).toEqual(array[0]);
    expect(result.hours).toEqual(array[1]);
    expect(result.rateDollars).toEqual(array[2]);
    expect(result.subTotal).toEqual(array[3]);
    expect(result.brdnPercentage).toEqual(array[4]);
    expect(result.frngDollars).toEqual(array[5]);
    expect(result.brdnTot).toEqual(array[6]);
    expect(result.frngTot).toEqual(array[7]);
    expect(result.total).toEqual(array[8]);
    expect(result.fullRate).toEqual(array[9]);
    expect(result.code).toEqual(array[10]);
    expect(result.type).toEqual(array[11]);
  });

  it('should return null from getClassicIncidentalLaborItem when input array is too small', () => {
    const array = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11'];

    const result = service.getClassicIncidentalLaborItem(array);

    expect(result).toBeNull();
  });

  it('should getClassicIndirectLaborItem as expected', () => {
    const array = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13'];

    const result = service.getClassicIndirectLaborItem(array);

    expect(result.indrectLabor).toEqual(array[0]);
    expect(result.labPercentage).toEqual(array[1]);
    expect(result.hours).toEqual(array[2]);
    expect(result.rateDollars).toEqual(array[3]);
    expect(result.subTotal).toEqual(array[4]);
    expect(result.brdnPercentage).toEqual(array[5]);
    expect(result.frngDollars).toEqual(array[6]);
    expect(result.brdnTot).toEqual(array[7]);
    expect(result.frngTot).toEqual(array[8]);
    expect(result.total).toEqual(array[9]);
    expect(result.fullRate).toEqual(array[10]);
    expect(result.code).toEqual(array[11]);
    expect(result.type).toEqual(array[12]);
  });

  it('should return null from getClassicIndirectLaborItem when input array is too small', () => {
    const array = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'];

    const result = service.getClassicIndirectLaborItem(array);

    expect(result).toBeNull();
  });

  it('should getClassicKeyIndicatorsItem as expected', () => {
    const array = ['1', '2', '3'];

    const result = service.getClassicKeyIndicatorsItem(array);

    expect(result.keyIndicators).toEqual(array[0]);
    expect(result.value).toEqual(array[1]);
    expect(result.percentage).toEqual(array[2]);
  });

  it('should return null from getClassicKeyIndicatorsItem when input array is too small', () => {
    const array = ['1', '2'];

    const result = service.getClassicKeyIndicatorsItem(array);

    expect(result).toBeNull();
  });

  it('should getClassicLaborEscalationItem as expected', () => {
    const array = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'];

    const result = service.getClassicLaborEscalationItem(array);

    expect(result.escalationPeriod).toEqual(array[0]);
    expect(result.description).toEqual(array[1]);
    expect(result.percentageOfContract).toEqual(array[2]);
    expect(result.laborHours).toEqual(array[3]);
    expect(result.escalationPercentage).toEqual(array[4]);
    expect(result.escalationDollars).toEqual(array[5]);
    expect(result.financingPercentage).toEqual(array[6]);
    expect(result.total).toEqual(array[7]);
    expect(result.code).toEqual(array[8]);
    expect(result.type).toEqual(array[9]);
  });

  it('should return null from getClassicLaborEscalationItem when input array is too small', () => {
    const array = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

    const result = service.getClassicLaborEscalationItem(array);

    expect(result).toBeNull();
  });

  it('should getClassicLaborFactoringItem as expected', () => {
    const array = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14'];

    const result = service.getClassicLaborFactoringItem(array);

    expect(result.laborFactoring).toEqual(array[0]);
    expect(result.factor).toEqual(array[1]);
    expect(result.percentageofDirectHrs).toEqual(array[2]);
    expect(result.hours).toEqual(array[3]);
    expect(result.rateDollars).toEqual(array[4]);
    expect(result.subTotal).toEqual(array[5]);
    expect(result.brdnPercentage).toEqual(array[6]);
    expect(result.frngDollars).toEqual(array[7]);
    expect(result.brdnTot).toEqual(array[8]);
    expect(result.frngTot).toEqual(array[9]);
    expect(result.total).toEqual(array[10]);
    expect(result.fullRate).toEqual(array[11]);
    expect(result.code).toEqual(array[12]);
    expect(result.type).toEqual(array[13]);
  });

  it('should return null from getClassicLaborFactoringItem when input array is too small', () => {
    const array = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13'];

    const result = service.getClassicLaborFactoringItem(array);

    expect(result).toBeNull();
  });

  it('should getClassicQuotedMaterialsItem as expected', () => {
    const array = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'];

    const result = service.getClassicQuotedMaterialsItem(array);

    expect(result.quotedMaterials).toEqual(array[0]);
    expect(result.alarm).toEqual(array[1]);
    expect(result.cost).toEqual(array[2]);
    expect(result.adjustmentPercentage).toEqual(array[3]);
    expect(result.adjustmentDollars).toEqual(array[4]);
    expect(result.adjCost).toEqual(array[5]);
    expect(result.vendor).toEqual(array[6]);
    expect(result.notes).toEqual(array[7]);
    expect(result.code).toEqual(array[8]);
    expect(result.type).toEqual(array[9]);
  });

  it('should return null from getClassicQuotedMaterialsItem when input array is too small', () => {
    const array = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

    const result = service.getClassicQuotedMaterialsItem(array);

    expect(result).toBeNull();
  });

  it('should getClassicSubcontractorsItem as expected', () => {
    const array = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14'];

    const result = service.getClassicSubcontractorsItem(array);

    expect(result.subcontractors).toEqual(array[0]);
    expect(result.alarm).toEqual(array[1]);
    expect(result.cost).toEqual(array[2]);
    expect(result.adjustmentPercentage).toEqual(array[3]);
    expect(result.adjustmentDollars).toEqual(array[4]);
    expect(result.adjCost).toEqual(array[5]);
    expect(result.taxPercentage).toEqual(array[6]);
    expect(result.overheadPercentage).toEqual(array[7]);
    expect(result.markupPercentage).toEqual(array[8]);
    expect(result.total).toEqual(array[9]);
    expect(result.vendor).toEqual(array[10]);
    expect(result.notes).toEqual(array[11]);
    expect(result.code).toEqual(array[12]);
    expect(result.type).toEqual(array[13]);
  });

  it('should return null from getClassicSubcontractorsItem when input array is too small', () => {
    const array = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13'];

    const result = service.getClassicSubcontractorsItem(array);

    expect(result).toBeNull();
  });

  it('should return defaultSection from getClassicUploadSection when cellText isnt matched', () => {
    const cellText = null;
    let defaultSection = ClassicUploadSection.finalPricing;
    let result = service.getClassicUploadSection(cellText, defaultSection);
    expect(result).toEqual(defaultSection);

    defaultSection = ClassicUploadSection.keyIndicators;
    result = service.getClassicUploadSection(cellText, defaultSection);
    expect(result).toEqual(defaultSection);
  });

  it('should return proper section from getClassicUploadSection when cellText is matched', () => {
    let cellText = 'Job';
    const defaultSection = null;
    let result = service.getClassicUploadSection(cellText, defaultSection);
    expect(result).toEqual(ClassicUploadSection.breakdown);

    cellText = 'Labor Type';
    result = service.getClassicUploadSection(cellText, defaultSection);
    expect(result).toEqual(ClassicUploadSection.directLabor);

    cellText = 'Equipment';
    result = service.getClassicUploadSection(cellText, defaultSection);
    expect(result).toEqual(ClassicUploadSection.equipment);

    cellText = 'Description';
    result = service.getClassicUploadSection(cellText, defaultSection);
    expect(result).toEqual(ClassicUploadSection.extension);

    cellText = 'Final Pricing';
    result = service.getClassicUploadSection(cellText, defaultSection);
    expect(result).toEqual(ClassicUploadSection.finalPricing);

    cellText = 'General Expenses';
    result = service.getClassicUploadSection(cellText, defaultSection);
    expect(result).toEqual(ClassicUploadSection.generalExpenses);

    cellText = 'Incidental Labor';
    result = service.getClassicUploadSection(cellText, defaultSection);
    expect(result).toEqual(ClassicUploadSection.incidentalLabor);

    cellText = 'Indirect Labor';
    result = service.getClassicUploadSection(cellText, defaultSection);
    expect(result).toEqual(ClassicUploadSection.indirectLabor);

    cellText = 'Job Name';
    result = service.getClassicUploadSection(cellText, defaultSection);
    expect(result).toEqual(ClassicUploadSection.jobInfo);

    cellText = 'Key Indicators';
    result = service.getClassicUploadSection(cellText, defaultSection);
    expect(result).toEqual(ClassicUploadSection.keyIndicators);

    cellText = 'Escalation Period';
    result = service.getClassicUploadSection(cellText, defaultSection);
    expect(result).toEqual(ClassicUploadSection.laborEscalation);

    cellText = 'Labor Factoring';
    result = service.getClassicUploadSection(cellText, defaultSection);
    expect(result).toEqual(ClassicUploadSection.laborFactoring);

    cellText = 'Quoted Materials';
    result = service.getClassicUploadSection(cellText, defaultSection);
    expect(result).toEqual(ClassicUploadSection.quotedMaterials);

    cellText = 'Subcontractors';
    result = service.getClassicUploadSection(cellText, defaultSection);
    expect(result).toEqual(ClassicUploadSection.subcontractors);
  });

  it('should insertData into the proper property of ClassicUpload', () => {
    const array = [
      '1',
      '2',
      '3',
      '4',
      '5',
      '6',
      '7',
      '8',
      '9',
      '10',
      '11',
      '12',
      '13',
      '14',
      '15',
      '16',
      '17',
      '18',
      '19',
      '20',
      '21',
      '22',
      '23',
      '24',
      '25',
      '26',
      '27',
      '28',
      '29',
      '30',
      '31',
      '32',
      '33',
      '34',
      '35',
      '36',
      '37',
      '38',
      '39',
    ];

    let payload = new ClassicUpload();
    let section = ClassicUploadSection.breakdown;
    service.insertData(array, payload, section);
    expect(payload.breakdown.length).toBeGreaterThan(0);

    payload = new ClassicUpload();
    section = ClassicUploadSection.directLabor;
    service.insertData(array, payload, section);
    expect(payload.directLabor.length).toBeGreaterThan(0);

    payload = new ClassicUpload();
    section = ClassicUploadSection.equipment;
    service.insertData(array, payload, section);
    expect(payload.equipment.length).toBeGreaterThan(0);

    payload = new ClassicUpload();
    section = ClassicUploadSection.extension;
    service.insertData(array, payload, section);
    expect(payload.extension.length).toBeGreaterThan(0);

    payload = new ClassicUpload();
    section = ClassicUploadSection.finalPricing;
    service.insertData(array, payload, section);
    expect(payload.finalPricing.length).toBeGreaterThan(0);

    payload = new ClassicUpload();
    section = ClassicUploadSection.generalExpenses;
    service.insertData(array, payload, section);
    expect(payload.generalExpenses.length).toBeGreaterThan(0);

    payload = new ClassicUpload();
    section = ClassicUploadSection.incidentalLabor;
    service.insertData(array, payload, section);
    expect(payload.incidentalLabor.length).toBeGreaterThan(0);

    payload = new ClassicUpload();
    section = ClassicUploadSection.indirectLabor;
    service.insertData(array, payload, section);
    expect(payload.indirectLabor.length).toBeGreaterThan(0);

    payload = new ClassicUpload();
    section = ClassicUploadSection.jobInfo;
    service.insertData(array, payload, section);
    expect(payload.jobInfo.length).toBeGreaterThan(0);

    payload = new ClassicUpload();
    section = ClassicUploadSection.keyIndicators;
    service.insertData(array, payload, section);
    expect(payload.keyIndicators.length).toBeGreaterThan(0);

    payload = new ClassicUpload();
    section = ClassicUploadSection.laborEscalation;
    service.insertData(array, payload, section);
    expect(payload.laborEscalation.length).toBeGreaterThan(0);

    payload = new ClassicUpload();
    section = ClassicUploadSection.laborFactoring;
    service.insertData(array, payload, section);
    expect(payload.laborFactoring.length).toBeGreaterThan(0);

    payload = new ClassicUpload();
    section = ClassicUploadSection.quotedMaterials;
    service.insertData(array, payload, section);
    expect(payload.quotedMaterials.length).toBeGreaterThan(0);

    payload = new ClassicUpload();
    section = ClassicUploadSection.subcontractors;
    service.insertData(array, payload, section);
    expect(payload.subcontractors.length).toBeGreaterThan(0);
  });

  it('should not insertData into the proper property of ClassicUpload if the array is empty', () => {
    let payload = new ClassicUpload();
    let section = ClassicUploadSection.breakdown;
    service.insertData([], payload, section);
    expect(payload.breakdown.length).toEqual(0);

    payload = new ClassicUpload();
    section = ClassicUploadSection.directLabor;
    service.insertData([], payload, section);
    expect(payload.directLabor.length).toEqual(0);

    payload = new ClassicUpload();
    section = ClassicUploadSection.equipment;
    service.insertData([], payload, section);
    expect(payload.equipment.length).toEqual(0);

    payload = new ClassicUpload();
    section = ClassicUploadSection.extension;
    service.insertData([], payload, section);
    expect(payload.extension.length).toEqual(0);

    payload = new ClassicUpload();
    section = ClassicUploadSection.finalPricing;
    service.insertData([], payload, section);
    expect(payload.finalPricing.length).toEqual(0);

    payload = new ClassicUpload();
    section = ClassicUploadSection.generalExpenses;
    service.insertData([], payload, section);
    expect(payload.generalExpenses.length).toEqual(0);

    payload = new ClassicUpload();
    section = ClassicUploadSection.incidentalLabor;
    service.insertData([], payload, section);
    expect(payload.incidentalLabor.length).toEqual(0);

    payload = new ClassicUpload();
    section = ClassicUploadSection.indirectLabor;
    service.insertData([], payload, section);
    expect(payload.indirectLabor.length).toEqual(0);

    payload = new ClassicUpload();
    section = ClassicUploadSection.jobInfo;
    service.insertData([], payload, section);
    expect(payload.jobInfo.length).toEqual(0);

    payload = new ClassicUpload();
    section = ClassicUploadSection.keyIndicators;
    service.insertData([], payload, section);
    expect(payload.keyIndicators.length).toEqual(0);

    payload = new ClassicUpload();
    section = ClassicUploadSection.laborEscalation;
    service.insertData([], payload, section);
    expect(payload.laborEscalation.length).toEqual(0);

    payload = new ClassicUpload();
    section = ClassicUploadSection.laborFactoring;
    service.insertData([], payload, section);
    expect(payload.laborFactoring.length).toEqual(0);

    payload = new ClassicUpload();
    section = ClassicUploadSection.quotedMaterials;
    service.insertData([], payload, section);
    expect(payload.quotedMaterials.length).toEqual(0);

    payload = new ClassicUpload();
    section = ClassicUploadSection.subcontractors;
    service.insertData([], payload, section);
    expect(payload.subcontractors.length).toEqual(0);
  });

  it('should run getEstimateRequest', () => {
    const obj = new ClassicUpload();
    const keyIndItem = new ClassicKeyIndicatorsItem();
    keyIndItem.keyIndicators = 'Net Cost';
    keyIndItem.value = '1.23';
    obj.keyIndicators.push(keyIndItem);
    const result = service.getEstimateRequest(obj, 123);
    expect(result.customerId).toEqual(123);
    expect(result.estimatedCost).toEqual(1.23);
  });
});
