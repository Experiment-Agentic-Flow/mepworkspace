import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { FormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { DevextremeTestDoublesModule, DxDataGridTestDoubleComponent } from '@hcworkspace/devextreme-test-doubles';
import { ResultsGridComponent } from './results-grid.component';

describe('ResultsGridComponent', () => {
  let component: ResultsGridComponent;
  let fixture: ComponentFixture<ResultsGridComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ResultsGridComponent],
      imports: [
        TranslocoTestingModule,
        TranslocoLocaleModule.init(),
        FormsModule,
        DevextremeTestDoublesModule
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
      ]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ResultsGridComponent);
    component = fixture.componentInstance;
    component.config = { columnDefinitions: [] };
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should ensure that the grid datasource is set to the search results', () => {
    fixture = TestBed.createComponent(ResultsGridComponent);
    component = fixture.componentInstance;
    component.config = <any>{};
    component.searchResults = [];
    fixture.detectChanges();

    const grid = fixture.debugElement.query(By.directive(DxDataGridTestDoubleComponent)).injector.get(DxDataGridTestDoubleComponent);
    expect(grid.dataSource).toBeDefined();
  });

  it('should configure the grid columns', () => {
    fixture = TestBed.createComponent(ResultsGridComponent);
    component = fixture.componentInstance;
    component.config = <any>{ columnDefinitions: {} };
    fixture.detectChanges();

    const grid = fixture.debugElement.query(By.directive(DxDataGridTestDoubleComponent)).injector.get(DxDataGridTestDoubleComponent);
    expect(grid.columns).toBeDefined();
  });
});
