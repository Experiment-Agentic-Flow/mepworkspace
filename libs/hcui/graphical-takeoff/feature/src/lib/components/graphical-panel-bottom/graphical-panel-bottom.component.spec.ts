import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { GraphicalPanelBottomComponent } from './graphical-panel-bottom.component';

describe('GraphicalPanelBottomComponent', () => {
  let component: GraphicalPanelBottomComponent;
  let fixture: ComponentFixture<GraphicalPanelBottomComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ GraphicalPanelBottomComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(GraphicalPanelBottomComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
