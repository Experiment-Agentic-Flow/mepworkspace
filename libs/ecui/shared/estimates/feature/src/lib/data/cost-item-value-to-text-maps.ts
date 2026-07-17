import { AdjustmentMethod } from '@hcworkspace/ecui/shared/cost-types/model';
import { ValueToText } from '@hcworkspace/ecui/utils-common-model';

export class CostItemValueToTextMaps {
  static readonly adjustmentMethod: ValueToText[] = [
    { value: AdjustmentMethod.Multiply, text: '', translationKey: 'adjustmentMethod.multiply' },
    { value: AdjustmentMethod.MarkupPercent, text: '', translationKey: 'adjustmentMethod.markupPercent' },
    { value: AdjustmentMethod.MarkupAmount, text: '', translationKey: 'adjustmentMethod.markupAmount' },
    { value: AdjustmentMethod.DiscountPercent, text: '', translationKey: 'adjustmentMethod.discountPercent' },
    { value: AdjustmentMethod.DiscountAmount, text: '', translationKey: 'adjustmentMethod.discountAmount' },
    { value: AdjustmentMethod.MarginPercent, text: '', translationKey: 'adjustmentMethod.marginPercent' },
  ];
}
