import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { WbsCreateComponent } from './wbs-create.component';
import { RouterTestingModule } from '@angular/router/testing';
import { MatIconModule } from '@angular/material';
import { PrimaryButtonComponent } from '../../../common/buttons/PrimaryButtonComponent';

describe('WbsCreateComponent', () => {
  let component: WbsCreateComponent;
  let fixture: ComponentFixture<WbsCreateComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports:[RouterTestingModule,MatIconModule],
      declarations: [ WbsCreateComponent,PrimaryButtonComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WbsCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
