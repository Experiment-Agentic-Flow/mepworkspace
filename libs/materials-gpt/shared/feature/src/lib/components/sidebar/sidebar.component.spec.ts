import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SidebarComponent } from './sidebar.component';

describe('SidebarComponent', () => {
  let component: SidebarComponent;
  let fixture: ComponentFixture<SidebarComponent>;

  beforeEach(async () => {

    await TestBed.configureTestingModule({
      declarations: [SidebarComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(SidebarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have isMini false by default', () => {
    expect(component.isMini).toBe(false);
  });

  it('should toggle isMini when toggleSidebar is called', () => {
    expect(component.isMini).toBe(false);
    component.toggleSidebar();
    expect(component.isMini).toBe(true);
    component.toggleSidebar();
    expect(component.isMini).toBe(false);
  });
});
