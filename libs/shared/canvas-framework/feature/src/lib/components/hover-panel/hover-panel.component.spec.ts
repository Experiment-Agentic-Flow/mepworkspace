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

  it('refreshPanel() should set showLinkIcon to true if selection.multiDrawingLink is valid', () => {
    component.selection = { multiDrawingLink: { linkDrawingName: "aaa", linkRevisionId: "bbb" } };
    component.showLinkIcon = false;
    component.refreshPanel();
    expect(component.showLinkIcon).toBeTruthy();
  });

  it('refreshPanel() should set displayName and linkId if selection.linkedView is valid', () => {
    component.selection = { linkedView: { linkDrawingName: "aaa", linkedViewId: "bbb" } };
    component.refreshPanel();
    expect(component.displayName).toEqual("aaa");
    expect(component.linkId).toEqual("bbb");
  });

  it('refreshPanel() should set showLinkIcon to false if selection.linkedView is valid', () => {
    component.selection = { linkedView: { linkDrawingName: "aaa", linkedViewId: "bbb" } };
    component.showLinkIcon = true;
    component.refreshPanel();
    expect(component.showLinkIcon).toBeFalsy();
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

  it('refreshPanel() should set showLinkIcon to true if selection.multiDrawingLink is valid after a valid linkedView call', () => {
    component.selection = { linkedView: { linkDrawingName: "aaa", linkedViewId: "bbb" } };
    component.refreshPanel();
    component.selection = { multiDrawingLink: { linkDrawingName: "aaa", linkRevisionId: "bbb" } };
    component.refreshPanel();
    expect(component.showLinkIcon).toBeTruthy();
  });

  it('refreshPanel() should set showLinkIcon to false if selection.linkedView is valid after a valid multiDrawingLink call', () => {
    component.selection = { multiDrawingLink: { linkDrawingName: "aaa", linkRevisionId: "bbb" } };
    component.refreshPanel();
    component.selection = { linkedView: { linkDrawingName: "aaa", linkedViewId: "bbb" } };
    component.refreshPanel();
    expect(component.showLinkIcon).toBeFalsy();
  });

  it('followLink() should emit linkId', () => {
    component.linkId = "asdf";
    const emitSpy = spyOn(component.hoverPanelEvent, 'emit');
    component.followLink();
    expect(emitSpy).toHaveBeenCalledWith("asdf");
  });


});
