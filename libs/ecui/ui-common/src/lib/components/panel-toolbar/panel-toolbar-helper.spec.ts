import { PanelToolbarItem  } from '../panel-toolbar/panel-toolbar.component';
import { PanelToolbarHelper } from './panel-toolbar-helper';

describe('PanelToolbarHelper', () => {
    let item1: PanelToolbarItem;
    let item2: PanelToolbarItem;
    let separator: PanelToolbarItem;
    let subject: PanelToolbarHelper;

    beforeEach(() => {
        item1 = new PanelToolbarItem();
        item2 = new PanelToolbarItem();
        separator = new PanelToolbarItem();
        item1.name = "hello";
        item2.name = "goodbye";
        separator.name = "separator";
        separator.isSeparator.set(true);

        subject = new PanelToolbarHelper([separator, item1, item2]);
    });

    describe('general', () => {
        it('should work', () => {
            expect(subject).toBeDefined();

            subject.updateItemTexts('prefix.', <any>{translate: (key: string) => key});
            
            expect(subject.selectItem("hello")).toBeTruthy();
            expect(subject.selectItem("goodbye")).toBeTruthy();
            subject.deselectSelected();
            expect(subject.findAndEnableItem()).toBe("hello");
        });
    });
});
