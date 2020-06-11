import { async, ComponentFixture, TestBed } from "@angular/core/testing"
import { RouterTestingModule } from "@angular/router/testing"
import { MatIconModule, MatIcon } from "@angular/material/icon";
import { TestHelper, MockMatIconComponent } from "../../test/TestHelper"
import { Key } from '@grapecity/wijmo';

import { FieldListDropdownComponent } from "./FieldListDropdownComponent"
import { TwineEstimateModule } from '@hcworkspace/twine-estimate';
import { FieldInfoSelectionMode, FieldInfoHeaderMode, FieldInfo } from './field-list/field-list.model';

describe(FieldListDropdownComponent.name, () => {
    let component: FieldListDropdownComponent;
    let fixture: ComponentFixture<FieldListDropdownComponent>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            imports: [RouterTestingModule, MatIconModule, TwineEstimateModule]
        })
            .overrideModule(MatIconModule, {
                remove: {
                    declarations: [MatIcon],
                    exports: [MatIcon]
                },
                add: {
                    declarations: [MockMatIconComponent],
                    exports: [MockMatIconComponent]
                }
            })
            .compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(FieldListDropdownComponent);
        component = fixture.componentInstance;
        component.id = "bscb";
        component.displayCategories = [];
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('On selecting an item', () => {
        let item: FieldInfo = new FieldInfo();
        item.key = "code";
        item.displayName = "Code";
        item.headerName = "";

        component.onSelectedFieldItem(item);
        expect(component.selectedItem).toEqual(item.displayName);

    });

    it('onFocusOut', () => {
        component.selectedItem = undefined;
        component.onFocusOut();

        component.selectedItem = "Code";
        component.onFocusOut();
        expect(component.dropDownErrorCode).toBeUndefined();

        component.OnFocusOutEvent = undefined;
        component.id = undefined || "1";
        component.onFocusOut();
        expect(component.focused).toBeFalsy();


        component.onFocusOut();

    })

    it('onKeyUp', () => {
        component.onKeyUp(({ keyCode: Key.Tab }) as KeyboardEvent);
        fixture.detectChanges();
        expect(component.focused).toBeTruthy();

        component.focused = true;
        component.onKeyUp(({ keyCode: Key.Down } || { keyCode: Key.Up }) as KeyboardEvent);
        expect(component.focused).toBeFalsy();

        component.focused = undefined;
        component.onKeyUp({ keyCode: Key.Delete } as KeyboardEvent);
        expect(component.focused).toBeUndefined();
    })

    it('on Focus', () => {
        component.onFocus();
        expect(component.focus).toBeTruthy();
    });

    it('onSelectedFieldIds', () => {
        let key = "code";
        component.disabledMembers = [...key];
        component.onSelectedFieldIds(key);

        expect(component.selectedItem).toEqual(key);
    });

    it('get styles', () => {
        component.inheritBackground = true;
        let color = component.backgroundColor;
        expect(color).toEqual('inherit');

        component.inheritBackground = false;
        component.disabled = true;
        color = component.backgroundColor;
        expect(color).toEqual('#F9F9FB');
    })
})