import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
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
        FormsModule,
        DevextremeTestDoublesModule
      ],
      providers: [
        { provide: TRANSLOCO_SCOPE, useValue: 'contentSearch' },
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

  describe('Grid Configuration', () => {

    it('should configure the grid\'s height to expand to the size of its parent', () => {
      fixture = TestBed.createComponent(ResultsGridComponent);
      component = fixture.componentInstance;
      component.config = <any>{ columnDefinitions: {} };
      fixture.detectChanges();
  
      const grid = fixture.debugElement.query(By.directive(DxDataGridTestDoubleComponent)).injector.get(DxDataGridTestDoubleComponent);
      expect(grid.height).toEqual("100%");
    });

    it('should configure the grid columns to be displayed', () => {
      fixture = TestBed.createComponent(ResultsGridComponent);
      component = fixture.componentInstance;
      component.config = <any>{ columnDefinitions: {} };
      fixture.detectChanges();
  
      const grid = fixture.debugElement.query(By.directive(DxDataGridTestDoubleComponent)).injector.get(DxDataGridTestDoubleComponent);
      expect(grid.columns).toBeDefined();
    });
  
    it('should display a border around the grid', () => {
      fixture = TestBed.createComponent(ResultsGridComponent);
      component = fixture.componentInstance;
      component.config = <any>{ columnDefinitions: {} };
      fixture.detectChanges();
  
      const grid = fixture.debugElement.query(By.directive(DxDataGridTestDoubleComponent)).injector.get(DxDataGridTestDoubleComponent);
      expect(grid.showBorders).toBeTruthy();
    });

    it('should show display grid row lines', () => {
      fixture = TestBed.createComponent(ResultsGridComponent);
      component = fixture.componentInstance;
      component.config = <any>{ columnDefinitions: {} };
      fixture.detectChanges();
  
      const grid = fixture.debugElement.query(By.directive(DxDataGridTestDoubleComponent)).injector.get(DxDataGridTestDoubleComponent);
      expect(grid.showRowLines).toBeTruthy();
    });

    it('should show display grid column lines', () => {
      fixture = TestBed.createComponent(ResultsGridComponent);
      component = fixture.componentInstance;
      component.config = <any>{ columnDefinitions: {} };
      fixture.detectChanges();
  
      const grid = fixture.debugElement.query(By.directive(DxDataGridTestDoubleComponent)).injector.get(DxDataGridTestDoubleComponent);
      expect(grid.showColumnLines).toBeTruthy();
    });
   
    it('should display a message when there are no results to be displayed', () => {
      fixture = TestBed.createComponent(ResultsGridComponent);
      component = fixture.componentInstance;
      component.config = <any>{ columnDefinitions: {} };
      fixture.detectChanges();
      
      const grid = fixture.debugElement.query(By.directive(DxDataGridTestDoubleComponent)).injector.get(DxDataGridTestDoubleComponent);
      expect(grid.noDataText).toBeDefined();
    });

    it('should allow columns to be resized', () => {
      fixture = TestBed.createComponent(ResultsGridComponent);
      component = fixture.componentInstance;
      component.config = <any>{ columnDefinitions: {} };
      fixture.detectChanges();
  
      const grid = fixture.debugElement.query(By.directive(DxDataGridTestDoubleComponent)).injector.get(DxDataGridTestDoubleComponent);
      expect(grid.allowColumnResizing).toBeTruthy();
    });

    it('should allow columns to be re-ordered', () => {
      fixture = TestBed.createComponent(ResultsGridComponent);
      component = fixture.componentInstance;
      component.config = <any>{ columnDefinitions: {} };
      fixture.detectChanges();
  
      const grid = fixture.debugElement.query(By.directive(DxDataGridTestDoubleComponent)).injector.get(DxDataGridTestDoubleComponent);
      expect(grid.allowColumnReordering).toBeTruthy();
    });

    it('should highliught rows when hovered over', () => {
      fixture = TestBed.createComponent(ResultsGridComponent);
      component = fixture.componentInstance;
      component.config = <any>{ columnDefinitions: {} };
      fixture.detectChanges();
  
      const grid = fixture.debugElement.query(By.directive(DxDataGridTestDoubleComponent)).injector.get(DxDataGridTestDoubleComponent);
      expect(grid.hoverStateEnabled).toBeTruthy();
    });

    it('should ensure that the grid datasource is set', () => {
      fixture = TestBed.createComponent(ResultsGridComponent);
      component = fixture.componentInstance;
      component.config = <any>{};
      component.searchResults = [];
      fixture.detectChanges();
  
      const grid = fixture.debugElement.query(By.directive(DxDataGridTestDoubleComponent)).injector.get(DxDataGridTestDoubleComponent);
      expect(grid.dataSource).toBeDefined();
    });
  });
});
