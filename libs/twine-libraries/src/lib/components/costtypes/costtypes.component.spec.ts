import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CosttypeTableComponent } from './costtypes.component';
import { IconButtonComponent } from '../../common/buttons/IconButtonComponent';
import { PrimaryButtonComponent } from '../../common/buttons/PrimaryButtonComponent';
import { ComboTitleComponent } from '../../common/combotitle/combo-title.component';
import { MatIconModule } from '@angular/material';
import { RouterTestingModule } from '@angular/router/testing';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { StoreModule } from '@ngrx/store';


xdescribe('CosttypeTableComponent', () => {
  let component: CosttypeTableComponent;
  let fixture: ComponentFixture<CosttypeTableComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CosttypeTableComponent,IconButtonComponent,PrimaryButtonComponent,ComboTitleComponent ],
      imports: [ RouterTestingModule, MatIconModule, FormsModule, HttpClientModule,StoreModule.forRoot({})],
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
});
