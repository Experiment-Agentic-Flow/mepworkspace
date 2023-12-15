export class ActionsOptions {
  addSearchItem: {
    text: string;
    isVisible: boolean;
    isTooltipVisible: boolean;
    tooltipEnabledText: string;
    tooltipDisabledText: string;
  } = { text: '', isVisible: true, tooltipEnabledText: '', tooltipDisabledText: '', isTooltipVisible: false };
  createNewItem: { isVisible: boolean } = { isVisible: false };

  linkSearchItem: {
    text: string;
    isVisible: boolean;
    isTooltipVisible: boolean;
    tooltipEnabledText: string;
    tooltipDisabledText: string;
  } = { text: '', isVisible: false, tooltipEnabledText: '', tooltipDisabledText: '', isTooltipVisible: false };

}
