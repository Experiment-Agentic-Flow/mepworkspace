import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ManageTypicalsComponent } from './manage-typicals.component';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { Router } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Subject } from 'rxjs';
import { TypicalsFacade } from '@hcworkspace/hcui/typicals/data-access';

describe('ManageTypicalsComponent', () => {
  let component: ManageTypicalsComponent;
  let fixture: ComponentFixture<ManageTypicalsComponent>;
  let typicalCreateSuccess = new Subject<any>();

  beforeEach(async () => {
    const router: Router = {
      navigate: () => { },
    } as any;

    const typicalsFacadeStub = <any>{
      typicalCreateSuccess$: typicalCreateSuccess.asObservable(),
      createTypical() {},
    };


    await TestBed.configureTestingModule({
      imports: [
        ManageTypicalsComponent,
        FormsModule, ReactiveFormsModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        { provide: Router, useFactory: () => router },
        {
          provide: TypicalsFacade,
          useFactory: () => typicalsFacadeStub,
        },
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ManageTypicalsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('on closePopUp', () => {
    it('should remove outlet route', () => {

      const router = TestBed.inject(Router);
      const routerSpy = spyOn(router, 'navigate');
      component.closePopUp();

      expect(routerSpy).toHaveBeenCalledOnceWith([{ outlets: { aux: null } }]);
    });

     it('should reset the values in the form', () => {
       component.closePopUp();

       expect(component.manageTypicalsForm.get('typicalsName').value).toBeNull();
     });
  });

  it('onPopupHiding should reset error and close popup', () => {
    spyOn(component.closeManageTypicalsPopUp, 'emit');

    component.onPopupHiding();

    expect(component.errorKey).toBeNull();
    expect(component.closeManageTypicalsPopUp.emit).toHaveBeenCalledWith(false);
  });

  describe('ngOnChanges', () => {
    it('should set isDisabledSavebutton to false if isEditTypicals not true', () => {
      component.isEditTypicals = false;

      component.ngOnChanges();

      expect(component.isDisabledSaveButton).toBeFalsy();
    });

    it('should set isDisabledSavebutton to true if isEditTypicals  true', () => {
      component.isEditTypicals = true;

      component.ngOnChanges();

      expect(component.isDisabledSaveButton).toBeTruthy();
    });
  });

  describe('createTypicals', () => {
    it('should call createTypical in facade with true', () => {
      const typicalsFacade: TypicalsFacade = TestBed.inject(TypicalsFacade);
      const createTypicalSpy = spyOn(typicalsFacade, 'createTypical');

      component.createTypicals();

      expect(createTypicalSpy).toHaveBeenCalledOnceWith(true);
    });

    it('should call closePopUp when typicalCreateSuccess true', () => {
      const typicalsFacade: TypicalsFacade = TestBed.inject(TypicalsFacade);

      typicalCreateSuccess.next({ response: true });
      const emits = [];
      typicalsFacade.typicalCreateSuccess$.subscribe((e)=> emits.push(e));

      const closePopupSpy = spyOn(component, 'closePopUp').and.callThrough();
      component.createTypicals();

      expect(emits[0]).toBeTruthy();
      expect(component.closePopUp).toHaveBeenCalled();
    });
  });
});
