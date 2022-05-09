import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { HoverPanelComponent } from './hover-panel.component';

describe('HoverPanelComponent', () => {
  let component: HoverPanelComponent;
  let fixture: ComponentFixture<HoverPanelComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ HoverPanelComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(HoverPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('ngOnChanges() should call refreshPanel', () => {
    const refreshSpy = spyOn(component, "refreshPanel");
    component.ngOnChanges();
    expect(refreshSpy).toHaveBeenCalled();
  });

  it('refreshPanel() should set displayName and linkId if selection.multiDrawingLink is valid', () => {
    component.selection = { multiDrawingLink: { linkDrawingName: "aaa", linkRevisionId: "bbb" } };
    component.refreshPanel();
    expect(component.displayName).toEqual("aaa");
    expect(component.linkId).toEqual("bbb");
  });

  it('refreshPanel() should set displayName and linkId if selection.linkedView is valid', () => {
    component.selection = { linkedView: { linkDrawingName: "aaa", linkedViewPartnerDrawingId: "bbb" } };
    component.refreshPanel();
    expect(component.displayName).toEqual("aaa");
    expect(component.linkId).toEqual("bbb");
  });

  it('refreshPanel() should not set displayName and linkId if selection is falsy', () => {
    component.selection = { };
    component.refreshPanel();
    expect(component.displayName).toBeFalsy();
    expect(component.linkId).toBeFalsy();
  });

  it('refreshPanel() should not set displayName and linkId if selection is truthy but does not have multiDrawingLink or linkedView', () => {
    component.selection = { test: "value" };
    component.refreshPanel();
    expect(component.displayName).toBeFalsy();
    expect(component.linkId).toBeFalsy();
  });

  it('followLink() should emit hoverPanelEvent event', () => {
    component.linkId = "asdf";
    component.data = {linkedViewPartnerDrawingId: 'dummy-id', viewport: {a: 321}};
    const emitSpy = spyOn(component.hoverPanelEvent, 'emit');
    component.followLink();
    expect(emitSpy).toHaveBeenCalledWith(component.data);
  });

});
