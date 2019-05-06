import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CosttypeTableComponent } from './costtypes.component';
import { CosttypeRowComponent } from '../costtype-row/costtype-row.component';
import { IconButtonComponent } from '../../common/buttons/IconButtonComponent';
import { PrimaryButtonComponent } from '../../common/buttons/PrimaryButtonComponent';
import { ComboTitleComponent } from '../../common/combotitle/combo-title.component';
import { MatIconModule } from '@angular/material';
import { RouterTestingModule } from '@angular/router/testing';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { StoreModule } from '@ngrx/store';
import { TestHelper } from 'libs/twine-libraries/src/test/TestHelper';
import { TextInputLogic } from '../costlibraries/common/TextInputLogic';
import { TextInputComponent } from '../costlibraries/common/TextInputComponent';
import { MoreMenuComponent } from '../../common/MoreMenuComponent';
import { InputLabelComponent } from '../costlibraries/common/InputLabelComponent';
import { TextInputErrorComponent } from '../costlibraries/common/TextInputErrorComponent';
import { ErrorMessagesComponent } from '../costlibraries/common/ErrorMessagesComponent';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { CosttypesFacade } from 'libs/twine-persist/src/lib/+state/costtypes/costtypes.facade';


describe('CosttypeTableComponent', () => {
  let component: CosttypeTableComponent;
  let fixture: ComponentFixture<CosttypeTableComponent>;

  beforeEach(async(() => {
    const costtypeFacadeStub = <any>{
      get getAllCostTypes() {return of([]);},
      loadAllCostTypes() {},
      get allCostTypes$() { return of([]); }
    };
    TestBed.configureTestingModule({
      declarations: [ CosttypeTableComponent,IconButtonComponent,PrimaryButtonComponent,ComboTitleComponent, CosttypeRowComponent,TextInputComponent,MoreMenuComponent, InputLabelComponent,TextInputErrorComponent,ErrorMessagesComponent ],
      imports: [ RouterTestingModule, MatIconModule, FormsModule, HttpClientModule,StoreModule.forRoot({})],
      providers: [{ provide: Store }, { provide: CosttypesFacade, useFactory: () => costtypeFacadeStub }]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CosttypeTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display required UI items',() =>{
    const helper = new TestHelper(fixture.debugElement);
    helper.mustHaveIds(['libraries-title','cost-type-tables-title-bar','cost-type-setting-iconSvg']);
    let elementPrimaryButton = helper.getElementById('costtype-add-button');

  });

});
