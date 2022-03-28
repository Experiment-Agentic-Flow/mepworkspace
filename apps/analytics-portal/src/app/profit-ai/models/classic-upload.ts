import { ClassicJobInfoItem } from './classic-job-info-item';
import { ClassicExtensionItem } from './classic-extension-item';
import { ClassicDirectLaborItem } from './classic-direct-labor-item';
import { ClassicIncidentalLaborItem } from './classic-incidental-labor-item';
import { ClassicLaborFactoringItem } from './classic-labor-factoring-item';
import { ClassicLaborEscalationItem } from './classic-labor-escalation-item';
import { ClassicIndirectLaborItem } from './classic-indirect-labor-item';
import { ClassicSubcontractorsItem } from './classic-subcontractors-item';
import { ClassicGeneralExpensesItem } from './classic-general-expenses-item';
import { ClassicEquipmentItem } from './classic-equipment-item';
import { ClassicQuotedMaterialsItem } from './classic-quoted-materials-item';
import { ClassicFinalPricingItem } from './classic-final-pricing-item';
import { ClassicKeyIndicatorsItem } from './classic-key-indicators-item';
import { ClassicBreakdownItem } from './classic-breakdown-item';

export class ClassicUpload {
  public breakdown: ClassicBreakdownItem[] = [];
  public directLabor: ClassicDirectLaborItem[] = [];
  public equipment: ClassicEquipmentItem[] = [];
  public extension: ClassicExtensionItem[] = [];
  public finalPricing: ClassicFinalPricingItem[] = [];
  public generalExpenses: ClassicGeneralExpensesItem[] = [];
  public incidentalLabor: ClassicIncidentalLaborItem[] = [];
  public indirectLabor: ClassicIndirectLaborItem[] = [];
  public jobInfo: ClassicJobInfoItem[] = [];
  public keyIndicators: ClassicKeyIndicatorsItem[] = [];
  public laborEscalation: ClassicLaborEscalationItem[] = [];
  public laborFactoring: ClassicLaborFactoringItem[] = [];
  public quotedMaterials: ClassicQuotedMaterialsItem[] = [];
  public subcontractors: ClassicSubcontractorsItem[] = [];
}
