import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { LibrariesComponent } from './libraries.component';
import { HttpClientModule } from '@angular/common/http';
import { RouterTestingModule } from '@angular/router/testing';
import { FormsModule } from '@angular/forms';
import { BrowserModule } from '@angular/platform-browser';
import { CostLibrariesComponent } from '../components/costlibraries/costlibraries.component';
import { TwineCommonModule } from '../common/twine-common.module';
import { CreateComponent } from '../components/costlibraries/create/create.component';
import { Store, StoreModule } from '@ngrx/store';
import { CostLibrariesFacade, SystemwbsesFacade } from '@hcworkspace/twine-persist';
import { SystemlevelTablesComponent } from '../components/systemlevel-tables/systemlevel-tables.component';
import { ViewcostlibrariesComponent } from '../components/costlibraries/viewcostlibraries/viewcostlibraries.component';

describe(LibrariesComponent.name, () => {
  let component: LibrariesComponent;
  let fixture: ComponentFixture<LibrariesComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [LibrariesComponent, CostLibrariesComponent,ViewcostlibrariesComponent, SystemlevelTablesComponent],
      imports: [RouterTestingModule, BrowserModule, FormsModule, HttpClientModule, TwineCommonModule, StoreModule.forRoot({})],
      providers: [CreateComponent, { provide: Store }, { provide: CostLibrariesFacade }, { provide: SystemwbsesFacade }]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(LibrariesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  //TODO: Revisit later - In ViewCostLibrariesComponent, Confusion on enabling realService as true to use real api service in costLibraryFacadeStub.
  xit('should create', () => {
    expect(component).toBeTruthy();
  });
});
