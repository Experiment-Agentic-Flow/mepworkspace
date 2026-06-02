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

  describe('roles', () => {
    it('should return roles from invitePersonsLogic when roles getter is accessed', () => {
      const roles = comp.roles;
      expect(roles).toBe(comp.invitePersonsLogic.roles);
      expect(roles.length).toBeGreaterThan(0);
    });
  });

  describe('onPersonSelected', () => {
    it('should add person to listedPersons when a new email is selected', () => {
      comp.onPersonSelected("user1@example.com");

      expect(comp.invitePersonsLogic.listedPersons.length).toBe(2);
      expect(comp.invitePersonsLogic.listedPersons[1].email).toBe("user1@example.com");
      expect(comp.invitePersonsLogic.listedPersons[1].isOwner).toBe(false);
    });

    it('should not add duplicate person when same email is selected twice', () => {
      comp.onPersonSelected("user1@example.com");
      comp.onPersonSelected("user1@example.com");

      expect(comp.invitePersonsLogic.listedPersons.length).toBe(2);
    });
  });

  describe('remove', () => {
    it('should remove person and emit personRemoved when person is not owner', () => {
      comp.onPersonSelected("user1@example.com");
      const personToRemove = comp.invitePersonsLogic.listedPersons[1];
      const emitSpy = jest.spyOn(comp.personRemoved, 'emit');

      comp.remove(personToRemove);

      expect(comp.invitePersonsLogic.listedPersons.length).toBe(1);
      expect(emitSpy).toHaveBeenCalledWith(personToRemove);
      expect(emitSpy).toHaveBeenCalledTimes(1);
    });

    it('should not remove owner and should not emit personRemoved when person is owner', () => {
      const owner = comp.invitePersonsLogic.listedPersons[0];
      const emitSpy = jest.spyOn(comp.personRemoved, 'emit');

      comp.remove(owner);

      expect(comp.invitePersonsLogic.listedPersons.length).toBe(1);
      expect(emitSpy).not.toHaveBeenCalled();
    });
  });

  describe('onRemoveKeyDown', () => {
    it('should remove person when Enter key is pressed on a non-owner', () => {
      comp.onPersonSelected("user1@example.com");
      const personToRemove = comp.invitePersonsLogic.listedPersons[1];
      const emitSpy = jest.spyOn(comp.personRemoved, 'emit');

      comp.onRemoveKeyDown({ key: "Enter" } as KeyboardEvent, personToRemove);

      expect(comp.invitePersonsLogic.listedPersons.length).toBe(1);
      expect(emitSpy).toHaveBeenCalledWith(personToRemove);
    });

    it('should remove person when Space key is pressed on a non-owner', () => {
      comp.onPersonSelected("user1@example.com");
      const personToRemove = comp.invitePersonsLogic.listedPersons[1];
      const emitSpy = jest.spyOn(comp.personRemoved, 'emit');

      comp.onRemoveKeyDown({ key: "Space" } as KeyboardEvent, personToRemove);

      expect(comp.invitePersonsLogic.listedPersons.length).toBe(1);
      expect(emitSpy).toHaveBeenCalledWith(personToRemove);
    });

    it('should not remove person when an unrelated key is pressed', () => {
      comp.onPersonSelected("user1@example.com");
      const personToRemove = comp.invitePersonsLogic.listedPersons[1];
      const emitSpy = jest.spyOn(comp.personRemoved, 'emit');

      comp.onRemoveKeyDown({ key: "Tab" } as KeyboardEvent, personToRemove);

      expect(comp.invitePersonsLogic.listedPersons.length).toBe(2);
      expect(emitSpy).not.toHaveBeenCalled();
    });

    it('should not remove owner when Enter key is pressed', () => {
      const owner = comp.invitePersonsLogic.listedPersons[0];
      const emitSpy = jest.spyOn(comp.personRemoved, 'emit');

      comp.onRemoveKeyDown({ key: "Enter" } as KeyboardEvent, owner);

      expect(comp.invitePersonsLogic.listedPersons.length).toBe(1);
      expect(emitSpy).not.toHaveBeenCalled();
    });
  });
});
