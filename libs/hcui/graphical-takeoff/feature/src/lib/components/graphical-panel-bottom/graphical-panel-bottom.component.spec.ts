import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { GraphicalPanelBottomComponent } from './graphical-panel-bottom.component';
import { UiCommonModule } from "@hcworkspace/ui-common";

describe('GraphicalPanelBottomComponent', () => {
  let component: GraphicalPanelBottomComponent;
  let fixture: ComponentFixture<GraphicalPanelBottomComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [UiCommonModule],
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

  it('should emit true when closePanel is called', () => {
    spyOn(component.close, 'emit');

    component.closePanel();

    expect(component.close.emit).toHaveBeenCalledWith(true);
  });

  it('should set isPanelOpen to false when closePanel is called', () => {
    expect(component.isPanelOpen).toBe(true);

    component.closePanel();

    expect(component.isPanelOpen).toBe(false);
  });
});
