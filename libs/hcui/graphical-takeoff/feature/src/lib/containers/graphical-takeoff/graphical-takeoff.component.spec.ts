import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { GraphicalTakeoffComponent } from './graphical-takeoff.component';

describe('GraphicalTakeoffComponent', () => {
  let component: GraphicalTakeoffComponent;
  let fixture: ComponentFixture<GraphicalTakeoffComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ GraphicalTakeoffComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(GraphicalTakeoffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set activeBottomPanel to search on onTakeOffToolbarSearch call', () => {
    component.activeBottomPanel = null;

    component.onTakeOffToolbarSearch();

    expect(component.activeBottomPanel).toBe('search');
  });

  it('should set activeBottomPanel to addCustomItem on onTakeOffToolbarAddCustomItem call', () => {
    component.activeBottomPanel = null;

    component.onTakeOffToolbarAddCustomItem();

    expect(component.activeBottomPanel).toBe('addCustomItem');
  });

  it('should set activeBottomPanel to auditTrail on onTakeOffToolbarAuditTrail call', () => {
    component.activeBottomPanel = null;

    component.onTakeOffToolbarAuditTrail();

    expect(component.activeBottomPanel).toBe('auditTrail');
  });

  it('should set isBottomPanelOpen to true on setActiveBottomPanel call', () => {
    component.isBottomPanelOpen = false;

    component.setActiveBottomPanel('test');

    expect(component.isBottomPanelOpen).toBe(true);
  });

  it('should set isBottomPanelOpen to false on second onTakeOffToolbarSearch call', () => {
    component.activeBottomPanel = null;

    component.onTakeOffToolbarSearch();
    fixture.detectChanges();
    component.onTakeOffToolbarSearch();

    expect(component.isBottomPanelOpen).toBe(false);
  });

  it('should set activeBottomPanel to null on second onTakeOffToolbarSearch call', () => {
    component.activeBottomPanel = null;

    component.onTakeOffToolbarSearch();
    fixture.detectChanges();
    component.onTakeOffToolbarSearch();

    expect(component.activeBottomPanel).toBe(null);
  });

  it('should set isBottomPanelOpen to false on closeActiveBottomPanel call', () => {
    component.toolbar = <any>{
      resetActiveElement(){}
    };
    const toolbarSpy = spyOn(component.toolbar, "resetActiveElement");
    component.isBottomPanelOpen = true;

    component.closeActiveBottomPanel();

    expect(component.isBottomPanelOpen).toBe(false);
  });

  it('should call toolbar.resetActiveElement on closeActiveBottomPanel call', () => {
    component.toolbar = <any>{
      resetActiveElement(){}
    };
    const toolbarSpy = spyOn(component.toolbar, "resetActiveElement");

    component.closeActiveBottomPanel();

    expect(toolbarSpy).toHaveBeenCalled();
  });
});
