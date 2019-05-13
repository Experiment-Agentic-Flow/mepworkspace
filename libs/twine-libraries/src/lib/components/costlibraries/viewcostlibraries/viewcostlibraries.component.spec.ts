import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { MatIconModule } from '@angular/material';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { Store, StoreModule } from '@ngrx/store';

import { ViewcostlibrariesComponent } from './viewcostlibraries.component';
import { MoreMenuComponent } from '../../../common/MoreMenuComponent';
import { CostLibrariesFacade } from '@hcworkspace/twine-persist';
import { of } from 'rxjs';
import { TestHelper } from '../../../../test/TestHelper';

// Share w/ others
export const costLibrariesFacadeStub = <any>{
  get allCostlibraries$() {
    return of([]);
  },
  loadAll() {}
};

describe('ViewcostlibrariesComponent', () => {
  let component: ViewcostlibrariesComponent;
  let fixture: ComponentFixture<ViewcostlibrariesComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ViewcostlibrariesComponent, MoreMenuComponent],
      imports: [RouterTestingModule, MatIconModule, FormsModule, HttpClientModule, StoreModule.forRoot({})],
      providers: [{ provide: Store }, { provide: CostLibrariesFacade, useFactory: () => costLibrariesFacadeStub }]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ViewcostlibrariesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display UI elements', () => {
    const helper = new TestHelper(fixture.debugElement);
    helper.mustHaveIds([
      'default-cost-library-container-info',
      'default-cost-library-card-name',
      'cost-libraries-card-date-info'
    ]);
  });

  // TODO: Revisit later - Confusion on enabling realService as true to use real api service in costLibraryFacadeStub.
  xdescribe('onInit', () => {
    it('should assign systemwbses observables.', () => {
      const costlibrariesFacadeStub = TestBed.get(CostLibrariesFacade);
      spyOnProperty(costlibrariesFacadeStub, 'allCostlibraries$').and.returnValue(of([]));

      const testFixture = TestBed.createComponent(ViewcostlibrariesComponent);
      const subject = testFixture.componentInstance;
      testFixture.detectChanges();
      expect(subject.newCostLibraries$).toBeTruthy();
    });
  });
});
