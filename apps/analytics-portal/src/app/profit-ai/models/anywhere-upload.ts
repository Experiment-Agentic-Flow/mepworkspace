import { AnywhereAuditTrailItem } from './anywhere-audit-trail-item';
import { AnywhereBidBreakdownItem } from './anywhere-bid-breakdown-item';
import { AnywhereDesignationQuotesItem } from './anywhere-designation-quotes-item';
import { AnywhereDesignationsItem } from './anywhere-designations-item';
import { AnywhereEquipmentItem } from './anywhere-equipment-item';
import { AnywhereExtensionItem } from './anywhere-extension-item';
import { AnywhereFieldLaborItem } from './anywhere-field-labor-item';
import { AnywhereFinalPriceItem } from './anywhere-final-price-item';
import { AnywhereGeneralExpensesItem } from './anywhere-general-expenses-item';
import { AnywhereIncidentalLaborItem } from './anywhere-incidental-labor-item';
import { AnywhereIndirectLaborItem } from './anywhere-indirect-labor-item';
import { AnywhereInfoItem } from './anywhere-info-item';
import { AnywhereKeyIndicatorsItem } from './anywhere-key-indicators-item';
import { AnywhereLaborEscalationItem } from './anywhere-labor-escalation-item';
import { AnywhereLaborFactoringItem } from './anywhere-labor-factoring';
import { AnywhereQuotesItem } from './anywhere-quotes-item';
import { AnywhereShopLaborItem } from './anywhere-shop-labor-item';
import { AnywhereSubcontractsitem } from './anywhere-subcontracts-item';

export class AnywhereUpload {
  info: AnywhereInfoItem = new AnywhereInfoItem();
  designations: AnywhereDesignationsItem[] = [];
  auditTrail: AnywhereAuditTrailItem[] = [];
  extension: AnywhereExtensionItem[] = [];
  fieldLabor: AnywhereFieldLaborItem[] = [];
  shopLabor: AnywhereShopLaborItem[] = [];
  incidentalLabor: AnywhereIncidentalLaborItem[] = [];
  laborFactoring: AnywhereLaborFactoringItem[] = [];
  laborEscalation: AnywhereLaborEscalationItem[] = [];
  indirectLabor: AnywhereIndirectLaborItem[] = [];
  equipment: AnywhereEquipmentItem[] = [];
  generalExpenses: AnywhereGeneralExpensesItem[] = [];
  subcontracts: AnywhereSubcontractsitem[] = [];
  designationQuotes: AnywhereDesignationQuotesItem[] = [];
  quotes: AnywhereQuotesItem[] = [];
  finalPrice: AnywhereFinalPriceItem[] = [];
  keyIndicators: AnywhereKeyIndicatorsItem[] = [];
  bidBreakdown: AnywhereBidBreakdownItem[] = [];
}
