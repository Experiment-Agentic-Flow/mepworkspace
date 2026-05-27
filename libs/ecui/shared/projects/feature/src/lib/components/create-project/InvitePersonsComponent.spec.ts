import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { FormsModule } from "@angular/forms";

import { BsComboBoxComponent, UserAvatarComponent } from '@hcworkspace/ecui/ui-common';
import { MockComponent } from 'ng-mocks';
import { InvitePersonsComponent } from "./InvitePersonsComponent";
import { InvitePersonsLogic } from "./invite-persons-logic";
import { setRoles } from "./InvitePersonsLogic.spec";

describe('InvitePersonsComponent', () => {
  let comp: InvitePersonsComponent;
  let fixture: ComponentFixture<InvitePersonsComponent>;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      declarations: [ InvitePersonsComponent, MockComponent(UserAvatarComponent), MockComponent(BsComboBoxComponent) ],
      imports: [ FormsModule ],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(InvitePersonsComponent);
    comp = fixture.componentInstance;
    comp.invitePersonsLogic = new InvitePersonsLogic();
    setRoles(comp.invitePersonsLogic);
    comp.invitePersonsLogic.init({email: "owner@example.com", name: "Owner"});
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      expect(comp).toBeDefined();
      expect(comp.roles).toBeDefined();
    });
  });

  describe('general', () => {
    it('can add/remove person', () => {
      comp.onPersonSelected("user1@example.com");
      expect(comp.invitePersonsLogic.listedPersons.length).toBe(2);

      comp.onRemoveKeyDown({ key: "Enter" } as KeyboardEvent, comp.invitePersonsLogic.listedPersons[1]);
      expect(comp.invitePersonsLogic.listedPersons.length).toBe(1);

      comp.onRemoveKeyDown({ key: "Space" } as KeyboardEvent, comp.invitePersonsLogic.listedPersons[0]);
    });
  });
});
