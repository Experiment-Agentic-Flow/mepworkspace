import { ViewInfoKeys } from '@hcworkspace/ecui/ui-common';
import { PanelToolbarHelper, PtbItemNames } from './panel-toolbar-helper';

describe('PanelToolbarHelper', () => {
    it('should work', () => {
        const subject = new PanelToolbarHelper();
        expect(subject).toBeDefined();

        subject.updateItemTexts('prefix.', <any>{translate: (key: string) => key});
        subject.changeView(ViewInfoKeys.TotalsPage);
        subject.changeView(ViewInfoKeys.Takeoff);
        
        subject.selectItem(PtbItemNames.estimateWbs);
        subject.selectItem(PtbItemNames.takeoffCalculator);
        expect(subject.activeTakeoffPanel).toBeTruthy();

        subject.deselectSelected();
        subject.findAndEnableItem();
    })
})