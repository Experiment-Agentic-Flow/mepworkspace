import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SymbolPointsComponent } from './symbol-points.component';

describe('SymbolPointsComponent', () => {
  let component: SymbolPointsComponent;
  let fixture: ComponentFixture<SymbolPointsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SymbolPointsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SymbolPointsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
