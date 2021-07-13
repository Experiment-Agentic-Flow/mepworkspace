import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SymbolPointsComponent } from './symbol-points.component';
import { of } from 'rxjs/internal/observable/of';
import { StateService } from '../../application-services/state.service';
import { DxSelectBoxModule, DxListModule } from 'devextreme-angular';
import { NO_ERRORS_SCHEMA, SimpleChange } from '@angular/core';

describe('SymbolPointsComponent', () => {
  let component: SymbolPointsComponent;
  let fixture: ComponentFixture<SymbolPointsComponent>;

  const stateServiceStub = {
    allSymbolPoints$: of(),
    selectedSymbolPointIds$: of(),
    loadSelectedSymbolPointIds() { },
    loadAllSymbolPoints(){},
    updateSelectedSymbolPointIds() { }
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DxSelectBoxModule, DxListModule],
      declarations: [ SymbolPointsComponent ],
      providers: [{ provide: StateService, useFactory: () => stateServiceStub}],
      schemas: [ NO_ERRORS_SCHEMA ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SymbolPointsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call loadSelectedSymbolPointIds on ngOnInit()', ()=> {
    const stateService = TestBed.inject(StateService);
    spyOn(stateService, 'loadSelectedSymbolPointIds').and.callThrough();
    component.ngOnInit();
    expect(stateService.loadSelectedSymbolPointIds).toHaveBeenCalled();
  })
  
  it('should assign observables from the state service on ngOnInit()', () => {
    const stateService = TestBed.inject(StateService);
    stateService.allSymbolPoints$ = of([{id: '1', name: 'Primary', tags: [], url: '', fileType: ''}]);
    stateService.selectedSymbolPointIds$ = of(['1', '2']);
    spyOn(stateService, 'loadSelectedSymbolPointIds');
    component.ngOnInit();
    fixture.detectChanges();
    expect(component.symbolPoints$).toEqual(stateService.allSymbolPoints$);
  });

  it('should call onUpdateSymbolPoints', () => {
    const stateService = TestBed.inject(StateService);
    spyOn(stateService, 'updateSelectedSymbolPointIds').and.callThrough();
    component.onUpdateSymbolPoints();
    expect(stateService.updateSelectedSymbolPointIds).toHaveBeenCalled();
  });

  
  it('should compare and update selectedSymbolPoints', () => {
    const testFixture = TestBed.createComponent(SymbolPointsComponent);
    const component = testFixture.componentInstance;
    testFixture.detectChanges();
    component.selectedSymbolPoints = [];
    const symbolPoint = 
    { removedItems: [],
      addedItems: [{fileType: "svg",
      id: '4',
      name: "_V3 New",
      tags: [],
      url: ""}]};
    component.onCheckboxChange(symbolPoint);
    console.log(component.selectedSymbolPoints);
    expect(component.selectedSymbolPoints).toEqual(['4']);
  });

  it('should compare and remove selected symbolpoints', ()=> {
    const testFixture = TestBed.createComponent(SymbolPointsComponent);
    const component = testFixture.componentInstance;
    testFixture.detectChanges();
    component.selectedSymbolPoints = ['1','2'];
    const symbolPoint = {
      removedItems:[{fileType: "svg",
      id: "1",
      name: "_V3 old",
      tags: [],
      url: ""
    }]};
    component.onCheckboxChange(symbolPoint);
    expect(component.selectedSymbolPoints).toEqual(['2']);
  });
  
  it('should compare and remove selected symbolpoints', ()=> {
    const testFixture = TestBed.createComponent(SymbolPointsComponent);
    const component = testFixture.componentInstance;
    testFixture.detectChanges();
    component.selectedSymbolPoints = ['1','2'];
    const symbolPoint = {
      removedItems:[{fileType: "svg",
      id: "3",
      name: "_V3 old",
      tags: [],
      url: ""
    }]};
    component.onCheckboxChange(symbolPoint);
    expect(component.selectedSymbolPoints).toEqual(['1','2']);
  });
});
