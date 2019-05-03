import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { MatIconModule } from '@angular/material';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { Store, StoreModule } from '@ngrx/store';
import { of } from 'rxjs';

import { CostLibrariesFacade } from '@hcworkspace/twine-persist';
import { ViewCostLibrariesComponent } from './viewcostlibraries.component';

// Share w/ others
export const costLibrariesFacadeStub = <any>{
  get allCostlibraries$() { return of([]); },
  loadAll() { },
}

describe(ViewCostLibrariesComponent.name, () => {
  let component: ViewCostLibrariesComponent;
  let fixture: ComponentFixture<ViewCostLibrariesComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ViewCostLibrariesComponent ],
      imports : [ RouterTestingModule, MatIconModule, FormsModule, HttpClientModule, StoreModule.forRoot({}) ],
      providers: [{provide: Store}, {provide: CostLibrariesFacade,  useFactory: () => costLibrariesFacadeStub}]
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
