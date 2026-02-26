import { ComponentRef, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ModusWcBadge, ModusWcButton, ModusWcIcon } from '@trimble-oss/moduswebcomponents-angular';
import { SidePanelHeaderAction, SidePanelHeaderComponent } from './side-panel-header.component';

describe('SidePanelHeaderComponent', () => {
  let component: SidePanelHeaderComponent;
  let fixture: ComponentFixture<SidePanelHeaderComponent>;
  let componentRef: ComponentRef<SidePanelHeaderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SidePanelHeaderComponent, ModusWcButton, ModusWcBadge, ModusWcIcon],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();

    fixture = TestBed.createComponent(SidePanelHeaderComponent);
    component = fixture.componentInstance;
    componentRef = fixture.componentRef;
  });

  it('should create', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should render title and badge when enabled', () => {
    componentRef.setInput('title', 'Filters');
    componentRef.setInput('badgeText', '12');
    componentRef.setInput('showBadge', true);
    fixture.detectChanges();

    const title = fixture.nativeElement.querySelector('.panel-title');
    const badge = fixture.nativeElement.querySelector('modus-wc-badge');

    expect(title?.textContent?.trim()).toBe('Filters');
    expect(badge?.textContent?.trim()).toBe('12');
  });

  it('should hide badge when showBadge is false', () => {
    componentRef.setInput('badgeText', '12');
    componentRef.setInput('showBadge', false);
    fixture.detectChanges();

    const badge = fixture.nativeElement.querySelector('modus-wc-badge');
    expect(badge).toBeFalsy();
  });

  it('should hide badge when badgeText is not set', () => {
    componentRef.setInput('showBadge', true);
    componentRef.setInput('badgeText', undefined);
    fixture.detectChanges();

    const badge = fixture.nativeElement.querySelector('modus-wc-badge');
    expect(badge).toBeFalsy();
  });

  it('should render only visible actions with labels', () => {
    const actions: SidePanelHeaderAction[] = [
      {
        icon: 'refresh',
        title: 'Refresh',
        action: jest.fn(),
      },
      {
        icon: 'close',
        title: 'Close',
        action: jest.fn(),
        show: () => false,
      },
    ];

    componentRef.setInput('actions', actions);
    fixture.detectChanges();

    const buttons = fixture.debugElement.queryAll(By.css('modus-wc-button.header-btn'));
    expect(buttons.length).toBe(1);

    const buttonEl = buttons[0].nativeElement as HTMLElement;
    expect(buttonEl.getAttribute('aria-label')).toBe('Refresh');
    expect(buttonEl.getAttribute('title')).toBe('Refresh');
  });

  it('should invoke action handler on buttonClick', () => {
    const actionSpy = jest.fn();
    const actions: SidePanelHeaderAction[] = [
      {
        icon: 'refresh',
        title: 'Refresh',
        action: actionSpy,
      },
    ];

    componentRef.setInput('actions', actions);
    fixture.detectChanges();

    const button = fixture.debugElement.query(By.css('modus-wc-button'));
    button.triggerEventHandler('buttonClick', new CustomEvent('buttonClick'));

    expect(actionSpy).toHaveBeenCalled();
  });

  it('should evaluate action visibility with show callback', () => {
    const showSpy = jest.fn(() => false);
    const action: SidePanelHeaderAction = {
      icon: 'settings',
      title: 'Settings',
      action: jest.fn(),
      show: showSpy,
    };

    const result = component.shouldShowAction(action);
    expect(showSpy).toHaveBeenCalled();
    expect(result).toBe(false);
  });
});
