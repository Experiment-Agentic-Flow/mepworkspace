import { waitForAsync, ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ContactPopupComponent } from './contact-popup.component';
import * as dialog from 'devextreme/ui/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { Component, Input } from '@angular/core';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { using } from 'jasmine-test-cases';

@Component({ selector: 'mep-contact-details', template: '' })
class MepContactDetailsComponent {
  @Input() onTheFlyContactCreate;
}

describe('ContactPopupComponent', () => {
  let component: ContactPopupComponent;
  let fixture: ComponentFixture<ContactPopupComponent>;

  const customPopupTrueDialogResultSub = <any>{
    show() {
      return Promise.resolve(true);
    }
  };

  const customPopupFalseDialogResultSub = <any>{
    show() {
      return Promise.resolve(false);
    }
  };

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [
        ContactPopupComponent,
        MepContactDetailsComponent
      ],
      imports:[
        DevextremeTestDoublesModule,
        RouterTestingModule,
        TranslocoTestingModule
      ],
      providers:[
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ContactPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe("canDeactivate",() => {
    it('should return true if the component was just created', () => {
      fixture = TestBed.createComponent(ContactPopupComponent);
      component = fixture.componentInstance;

      const canDeactivate = component.canDeactivate();

      expect(canDeactivate).toBeTruthy();
    });

    it('should return false if there are changes on the form and cancels discard changes',fakeAsync(() => {
      component.safeForDeactivate = false;
      fixture.detectChanges();
      spyOn(dialog, 'custom').and.callFake(() => customPopupFalseDialogResultSub);

      const result = component.canDeactivate() as Promise<boolean>;
      tick();

      result.then(value => expect(value).toBeFalsy());
    }));


    it('should return a promise of bool which contains true if there are changes on the form and discard changes is accepted', fakeAsync(() => {
      component.safeForDeactivate = false;
      fixture.detectChanges();
      spyOn(dialog, 'custom').and.callFake(() => customPopupTrueDialogResultSub);

      const result = component.canDeactivate() as Promise<boolean>;
      tick();

      result.then(value => expect(value).toBeTruthy());
    }));

    it('should return false when press Cancel on discard changes', () => {
      component.safeForDeactivate = false;
      const dxCustomDialogSpy = spyOn(dialog, 'custom').and.callThrough();

      component.canDeactivate();

      const cancelButtonResult = dxCustomDialogSpy.calls.first().args[0].buttons[0].onClick({});
      expect(cancelButtonResult).toBeFalsy();
    });

    it('should return true when press OK to discard changes ', () => {
      component.safeForDeactivate = false;
      const dxCustomDialogSpy = spyOn(dialog, 'custom').and.callThrough();

      component.canDeactivate();

      const okButtonResult = dxCustomDialogSpy.calls.first().args[0].buttons[1].onClick({});
      expect(okButtonResult).toBeTruthy();
    });
  });

  it('should close popup',() => {
    const activatedRoute = TestBed.inject(ActivatedRoute);
    const router = TestBed.inject(Router);
    spyOn(router,'navigate');

    component.closePopup();

    expect(router.navigate).toHaveBeenCalledWith([{ outlets: { 'create-contact-popup': null } }],{ relativeTo: activatedRoute.parent });
  });

  it('should close popup when contact is created on the fly',() =>{
    spyOn(component,'closePopup');

    component.onTheFlyContactCreated({});
    fixture.detectChanges();

    expect(component.closePopup).toHaveBeenCalledTimes(1);
  });

  it('should close popup when contact creation on the fly is cancelled', () => {
    spyOn(component,'closePopup');

    component.onTheFlyContactCancelled({});
    fixture.detectChanges();

    expect(component.closePopup).toHaveBeenCalledTimes(1);
  });

  using.cases([false],[true]).
  it('should set safeForDeactivate flag',(contactDetailsChanged) => {
    const safeForDeactivate = !contactDetailsChanged;
    component.onContactDetailsChanged(contactDetailsChanged);
    fixture.detectChanges();

    expect(component.safeForDeactivate).toEqual(safeForDeactivate);
  })
});
