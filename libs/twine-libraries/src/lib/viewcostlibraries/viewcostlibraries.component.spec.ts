import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { MatIconModule } from '@angular/material';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { Store } from '@ngrx/store';

import { ViewCostLibrariesComponent } from './viewcostlibraries.component';
import { CreateComponent } from '../components/costlibraries/create/create.component';

describe(ViewCostLibrariesComponent.name, () => {
  let component: ViewCostLibrariesComponent;
  let fixture: ComponentFixture<ViewCostLibrariesComponent>;

  beforeEach(async(() => {

    const createComponentStub = <any>{}

    TestBed.configureTestingModule({
      declarations: [ ViewCostLibrariesComponent ],
      imports : [ RouterTestingModule, MatIconModule, FormsModule, HttpClientModule ],
      providers: [{provide: Store},
        {provide: CreateComponent, useFactory: () => createComponentStub}]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ViewCostLibrariesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
