import { PanelToolbarItem  } from '../panel-toolbar/panel-toolbar.component';
import { PanelToolbarHelper } from './panel-toolbar-helper';

describe('PanelToolbarHelper', () => {
    it('should work', () => {
        let item1 = new PanelToolbarItem();
        let item2 = new PanelToolbarItem();
        item1.name = "hello";
        item1.name = "goodbye";

        const subject = new PanelToolbarHelper([item1]);
        expect(subject).toBeDefined();

        subject.updateItemTexts('prefix.', <any>{translate: (key: string) => key});
        
        subject.selectItem("hello");
        subject.selectItem("goodbye");
        subject.deselectSelected();
        subject.findAndEnableItem();
    })
})