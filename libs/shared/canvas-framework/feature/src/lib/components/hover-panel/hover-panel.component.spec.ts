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

  it('refreshPanel() should set displayName and linkId if seelction.MultiDrawingLink is truthy', () => {
    component.selection = { multiDrawingLink: { linkDrawingName: "aaa", linkRevisionId: "bbb" } };
    component.refreshPanel();
    expect(component.displayName).toEqual("aaa");
    expect(component.linkId).toEqual("bbb");
  });

  it('refreshPanel() should not set displayName and linkId if seelction.MultiDrawingLink is falsy', () => {
    component.selection = { };
    component.refreshPanel();
    expect(component.displayName).toBeFalsy();
    expect(component.linkId).toBeFalsy();
  });

  it('followLink() should emit linkId', () => {
    component.linkId = "asdf";
    const emitSpy = spyOn(component.hoverPanelEvent, 'emit');
    component.followLink();
    expect(emitSpy).toHaveBeenCalledWith("asdf");
  });


});
