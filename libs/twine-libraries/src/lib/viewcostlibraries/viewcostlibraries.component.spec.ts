import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { MatIconModule } from '@angular/material';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { Store } from '@ngrx/store';

import { ViewcostlibrariesComponent } from './viewcostlibraries.component';
import { CreateComponent } from '../components/costlibraries/create/create.component';
import { MoreMenuComponent } from '../common/MoreMenuComponent';

describe('ViewcostlibrariesComponent', () => {
  let component: ViewcostlibrariesComponent;
  let fixture: ComponentFixture<ViewcostlibrariesComponent>;

  beforeEach(async(() => {

    const createComponentStub = <any>{}

    TestBed.configureTestingModule({
      declarations: [ ViewcostlibrariesComponent, MoreMenuComponent ],
      imports : [ RouterTestingModule, MatIconModule, FormsModule, HttpClientModule ],
      providers: [{provide: Store},
        {provide: CreateComponent, useFactory: () => createComponentStub}]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ViewcostlibrariesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
