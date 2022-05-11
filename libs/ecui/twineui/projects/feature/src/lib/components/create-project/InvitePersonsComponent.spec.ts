import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from "@angular/forms";
import { MatIconModule } from "@angular/material/icon";

import { InvitePersonsLogic } from "./InvitePersonsLogic"
import { InvitePersonsComponent } from "./InvitePersonsComponent"
import { setRoles } from "./InvitePersonsLogic.spec"
import { MockComponent } from 'ng-mocks';
import { UserAvatarComponent, BsComboBoxComponent } from '@hcworkspace/ecui/ui-common';

describe(InvitePersonsComponent.name, () => {
    let comp: InvitePersonsComponent;
    let fixture: ComponentFixture<InvitePersonsComponent>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            declarations: [ InvitePersonsComponent, MockComponent(UserAvatarComponent), MockComponent(BsComboBoxComponent) ],
            imports: [ FormsModule, MatIconModule ]
        });
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(InvitePersonsComponent);
        comp = fixture.componentInstance;
        comp.invitePersonsLogic = new InvitePersonsLogic();
        setRoles(comp.invitePersonsLogic);
        comp.invitePersonsLogic.init({email: "owner@example.com", name: "Owner"});
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(comp).toBeDefined();
        expect(comp.roles).toBeDefined();
    });

    it('can add/remove person', () => {
        comp.onPersonSelected("user1@example.com");
        expect(comp.invitePersonsLogic.listedPersons.length).toBe(2);

        comp.onRemoveKeyDown({ key: "Enter" } as KeyboardEvent, comp.invitePersonsLogic.listedPersons[1]);
        expect(comp.invitePersonsLogic.listedPersons.length).toBe(1);

        comp.onRemoveKeyDown({ key: "Space" } as KeyboardEvent, comp.invitePersonsLogic.listedPersons[0]);
    });
});
