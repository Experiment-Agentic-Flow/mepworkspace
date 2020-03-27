import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { CostTypeSettingsComponent } from './cost-type-settings.component';
import { TextInputComponent } from '../../../common/textinput/TextInputComponent';
import { ErrorMessagesComponent } from '../../../common/errormessages/ErrorMessagesComponent';
import { InputLabelComponent } from '../../../common/inputlabel/InputLabelComponent';
import { TextInputErrorComponent } from '../../../common/textinput/TextInputErrorComponent';
import { RouterTestingModule } from '@angular/router/testing';
import { FormsModule } from '@angular/forms';
import { Store, StoreModule } from '@ngrx/store';
import { MatIconModule } from '@angular/material/icon';
import { CosttypesettingsFacade } from '@hcworkspace/twine-persist';
import { of } from 'rxjs';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { Key } from '@grapecity/wijmo';
import { TestHelper } from 'libs/twine-libraries/src/test/TestHelper';

describe(CostTypeSettingsComponent.name, () => {
  let component: CostTypeSettingsComponent;
  let fixture: ComponentFixture<CostTypeSettingsComponent>;

  beforeEach(async(() => {
    const costtypeSettingsFacadeStub = {
      get costtypesettings$() {
        return of({
          id: '0',
          name: 'Cost Type Table',
          createdon: new Date(),
          datemodified: new Date(),
          lastmodifiedby: 'Labor'
        });
      },
      loadAll() { },
      editCosttypeSettings: () => { }
    };
    TestBed.configureTestingModule({
      declarations:
        [CostTypeSettingsComponent,
          TextInputComponent,
          ErrorMessagesComponent,
          InputLabelComponent,
          TextInputErrorComponent],
      imports: [RouterTestingModule, MatIconModule, FormsModule, TranslocoTestingModule, TranslocoLocaleModule.init(), StoreModule.forRoot({})],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }} },
        { provide: Store }, { provide: CosttypesettingsFacade, useFactory: () => costtypeSettingsFacadeStub }]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CostTypeSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onInit', () => {
    it('should assign costtypesettingsfacade observables.', () => {
      const costtypeSettingsFacadeStub = TestBed.get(CosttypesettingsFacade);
      spyOnProperty(costtypeSettingsFacadeStub, 'costtypesettings$').and.returnValue(of({
        id: '0',
        name: 'Cost Type Table',
        createdon: new Date(),
        datemodified: new Date(),
        lastmodifiedby: 'Labor'
      }));

      const testFixture = TestBed.createComponent(CostTypeSettingsComponent);
      const subject = testFixture.componentInstance;
      testFixture.detectChanges();

      expect(subject.costtypeSettings).toBeTruthy();
    });
  });

  it('should not create cost category w/o name', () => {
    component.name.value = '';
    component.validateNameBlur();
    expect(component.name.errorCode).toBeTruthy();
    expect(component.name.errorCode).toBe('fieldIsRequired');
  });

  it('should not create cost category with less than 3 char length', () => {
    component.name.value = 'AB';
    component.validateNameBlur();
    expect(component.name.errorCode).toBeTruthy();
    expect(component.name.errorCode).toBe('fieldMustBeMoreChars');
  });

  it('should not create cost category name with more than 100 characters', () => {
    // Entered 101 characters
    component.name.value = 'abcdefghijklmnopqrstuvwxyz12345abcdefghijklmnopqrstuvwxyz1234abcdefghijklmnopqrstuvwxyz1234abcdefghij';
    component.validateNameKey();
    fixture.detectChanges();
    expect(component.name.errorCode).toBeTruthy();
    expect(component.name.errorCode).toBe('fieldMustBeFewerChars');
  });

  it('Should enable edit on Enter and spance',()=>{
    
    component.name.value = 'AB';
    
    let event = { keyCode:Key.Enter, target: new EventTarget } as KeyboardEvent;
    component.onTabKeyEsc(event);
    expect(component.name.focused).toBeTruthy();
  });

  it('Apply changes on Name',()=>{
    component.costtypeSettings={'id':'01','name':'Old Name','createdon':new Date(),'datemodified':null,'lastmodifiedby':'User1'};
    component.name.value="Name";
    component.applyNameChanges();
    expect(component.costtypeSettings.name==component.name.value).toBeTruthy();
  })
});
