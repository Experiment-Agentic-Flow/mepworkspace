import { PanelToolbarItem  } from '../panel-toolbar/panel-toolbar.component';
import { PanelToolbarHelper } from './panel-toolbar-helper';

describe('PanelToolbarHelper', () => {
    it('should work', () => {
        let item1 = new PanelToolbarItem();
        let item2 = new PanelToolbarItem();
        let separator = new PanelToolbarItem();
        item1.name = "hello";
        item2.name = "goodbye";
        separator.name = "separator";
        separator.isSeparator.set(true);

        const subject = new PanelToolbarHelper([separator, item1, item2]);
        expect(subject).toBeDefined();

        subject.updateItemTexts('prefix.', <any>{translate: (key: string) => key});
        
        expect(subject.selectItem("hello")).toBeTruthy();
        expect(subject.selectItem("goodbye")).toBeTruthy();
        subject.deselectSelected();
        expect(subject.findAndEnableItem()).toBe("hello");
    })
})