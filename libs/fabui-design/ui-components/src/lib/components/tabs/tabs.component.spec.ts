import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ModusWcTabsComponent, Tab } from './tabs.component';

describe('ModusWcTabsComponent', () => {
  let component: ModusWcTabsComponent;
  let fixture: ComponentFixture<ModusWcTabsComponent>;

  const mockTabs: Tab[] = [
    { id: 'tab1', label: 'Tab 1' },
    { id: 'tab2', label: 'Tab 2', icon: 'home' },
    { id: 'tab3', label: 'Tab 3', disabled: true }
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModusWcTabsComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(ModusWcTabsComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('tabs', mockTabs);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have default activeTabIndex 0', () => {
    expect(component.activeTabIndex()).toBe(0);
  });

  it('should normalize size values', () => {
    fixture.componentRef.setInput('size', 'small');
    expect(component.normalizedSize()).toBe('sm');
    
    fixture.componentRef.setInput('size', 'medium');
    expect(component.normalizedSize()).toBe('md');
    
    fixture.componentRef.setInput('size', 'large');
    expect(component.normalizedSize()).toBe('lg');
  });

  it('should emit tabChange event when tab is clicked', () => {
    const spy = jest.spyOn(component.tabChange, 'emit');
    
    const tab = mockTabs[1];
    const clickEvent = new MouseEvent('click');
    component.onTabClick(1, tab, clickEvent);
    
    expect(spy).toHaveBeenCalled();
    const emittedEvent = spy.mock.calls[0][0] as CustomEvent<{ previousTab: number; newTab: number }>;
    expect(emittedEvent.detail.previousTab).toBe(0);
    expect(emittedEvent.detail.newTab).toBe(1);
  });

  it('should not emit event when clicking disabled tab', () => {
    const spy = jest.spyOn(component.tabChange, 'emit');
    
    const tab = mockTabs[2]; // disabled tab
    const clickEvent = new MouseEvent('click');
    component.onTabClick(2, tab, clickEvent);
    
    expect(spy).not.toHaveBeenCalled();
  });

  it('should check if tab is active', () => {
    fixture.componentRef.setInput('activeTabIndex', 1);
    fixture.detectChanges();
    
    expect(component.isTabActive(0)).toBe(false);
    expect(component.isTabActive(1)).toBe(true);
  });
});
