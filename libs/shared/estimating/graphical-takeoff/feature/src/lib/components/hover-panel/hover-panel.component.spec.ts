import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HoverPanelComponent } from './hover-panel.component';

describe('HoverPanelComponent', () => {
  let component: HoverPanelComponent;
  let fixture: ComponentFixture<HoverPanelComponent>;

  function createComponent(inputs: { links?: { title: string; linkData: any }[] } = {}) {
    fixture = TestBed.createComponent(HoverPanelComponent);
    component = fixture.componentInstance;
    if ('links' in inputs) {
      fixture.componentRef.setInput('links', inputs.links);
    }
    fixture.detectChanges();
    return component;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [HoverPanelComponent],
    }).compileComponents();
  });

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  it('followLink() should emit hoverPanelEvent event', () => {
    const linkData = { title: 'test', linkData: { drawingId: 'dummy-id', viewport: { a: 321 } } };
    createComponent({ links: [linkData] });

    const emitSpy = jest.spyOn(component.hoverPanelEvent, 'emit');
    component.followLink(linkData);
    expect(emitSpy).toHaveBeenCalledWith(linkData);
  });
});
