import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { LibrariesComponent } from './libraries.component';
import { HttpClientModule } from '@angular/common/http';
import { RouterTestingModule } from '@angular/router/testing';
import { FormsModule } from '@angular/forms';
import { BrowserModule } from '@angular/platform-browser';
import { CostlibrariesComponent } from '../components/costlibraries/costlibraries.component';
import { TwineCommonModule } from '../common/twine-common.module';
import { CreateComponent } from '../components/costlibraries/create/create.component';
import { Store } from '@ngrx/store';
import { CostlibrariesFacade, SystemwbsesFacade } from '@hcworkspace/twine-persist';
import { SystemlevelTablesComponent } from '../components/systemlevel-tables/systemlevel-tables.component';
import { ViewcostlibrariesComponent } from '../components/costlibraries/viewcostlibraries/viewcostlibraries.component';

describe(LibrariesComponent.name, () => {
  let component: LibrariesComponent;
  let fixture: ComponentFixture<LibrariesComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [LibrariesComponent, CostlibrariesComponent,ViewcostlibrariesComponent, SystemlevelTablesComponent],
      imports: [RouterTestingModule, BrowserModule, FormsModule, HttpClientModule, TwineCommonModule],
      providers: [CreateComponent, { provide: Store }, { provide: CostlibrariesFacade }, { provide: SystemwbsesFacade }]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(LibrariesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  xit('should create', () => {
    expect(component).toBeTruthy();
  });
});
