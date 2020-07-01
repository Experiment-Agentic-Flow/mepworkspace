import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { MatIconModule } from '@angular/material/icon';
import { Key } from '@grapecity/wijmo';
import { PanelToolbarComponent, PanelToolbarItem } from './panel-toolbar.component';
import { TwineCommonModule } from '@hcworkspace/twine-libraries';

describe(PanelToolbarComponent.name, () => {
    let component: PanelToolbarComponent;
    let fixture: ComponentFixture<PanelToolbarComponent>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            imports: [MatIconModule, TwineCommonModule],
            declarations: [PanelToolbarComponent],
            providers: []
        }).compileComponents();
    }));

    beforeEach(() => {
       fixture = TestBed.createComponent(PanelToolbarComponent);
       component = fixture.componentInstance;
       fixture.detectChanges();
    });

    it('should create', () => {
       expect(component).toBeTruthy();
    });

    it('toolbarClick', () => {
        setupItems();
        expect(component.expanded).toBeFalsy();

        component.toolbarClick('toggle');
        expect(component.expanded).toBeTruthy();

        const spy = spyOn(component.itemClicked, 'emit');
        component.toolbarClick(component.items[0].name);
        expect(spy).toHaveBeenCalled();

        component.toolbarClick('toggle');
        expect(component.expanded).toBeFalsy();
    });

    it('onKeyUpItem', () => {
        setupItems();
        const spy = spyOn(component.itemClicked, 'emit');
        component.onKeyUpItem({keyCode: Key.Enter, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent, component.items[0].name);
        expect(spy).toHaveBeenCalled();
    });

    function setupItems() {
        let item = new PanelToolbarItem();
        item.name = 'estimateInfo';
        item.caption = 'Estimate Info';
        item.icon = 'info';
        component.items.push(item);

        // Hide it later
        item = new PanelToolbarItem();
        item.name = 'estimateWbs';
        item.caption = 'Estimate WBS';
        item.icon = 'wbs_type';
        component.items.push(item);
    }
});