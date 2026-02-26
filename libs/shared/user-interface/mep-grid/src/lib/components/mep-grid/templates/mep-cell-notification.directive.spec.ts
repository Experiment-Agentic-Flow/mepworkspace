import { CommonModule } from '@angular/common';
import { Component, provideZoneChangeDetection } from '@angular/core';
import { TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { createMEPCellNotification } from '../options/mep-cell-notification-options';
import { MEPCellNotificationDirective } from './mep-cell-notification.directive';

@Component({
  template: ` <div mepCellNotification [notificationOption]="notificationOption">0.000</div> `,
  standalone: false
})
class WrapperComponent {
  notificationOption = createMEPCellNotification();
}
describe('MEPCellNotificationDirective', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [CommonModule],
        declarations: [WrapperComponent, MEPCellNotificationDirective],
        providers: [
          provideZoneChangeDetection()
        ]
      }).compileComponents();
    })
  );

  it('should create', () => {
    const fixture = TestBed.createComponent(WrapperComponent);
    fixture.detectChanges();
    const subject = fixture.debugElement.queryAllNodes(By.directive(MEPCellNotificationDirective))[0];
    expect(subject).toBeTruthy();
  });

  describe('showNoticationElement', () => {
    it('should not show icon if notification option visible is false', () => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.notificationOption = createMEPCellNotification({
        iconMode: 'image',
      });
      fixture.detectChanges();

      const notificationElement = fixture.debugElement.query(By.css('.row'));

      expect(notificationElement).toBeNull();
    });

    it('should not show icon if noticationOption is undefined', () => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.notificationOption = undefined;
      fixture.detectChanges();

      const notificationElement = fixture.debugElement.query(By.css('.row'));

      expect(notificationElement).toBeNull();
    });

    it('should show icon if notication option visible is true', () => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.notificationOption = createMEPCellNotification({
        iconMode: 'image',
        iconImageUrl: 'icon.svg',
        visible: true,
      });
      fixture.detectChanges();

      const notificationIcon = fixture.debugElement.query(By.css('img')).nativeElement as HTMLImageElement;

      expect(notificationIcon).not.toBeNull();
      expect(notificationIcon.src).toContain('icon.svg');
    });

    it('should set the notification class if showNotification is true', () => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.notificationOption = createMEPCellNotification({
        iconMode: 'image',
        iconImageUrl: 'icon.svg',
        notificationCssClass: 'notification',
        visible: true,
      });
      fixture.detectChanges();

      const notificationRow = fixture.debugElement.query(By.css('.row')).nativeElement as HTMLDivElement;

      expect(notificationRow.classList).toContain('notification');
    });

    it('should show icon right of parent if iconPosition is right', () => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.notificationOption = createMEPCellNotification({
        iconMode: 'image',
        iconImageUrl: 'icon.svg',
        iconPosition: 'right',
        visible: true,
      });
      fixture.detectChanges();

      const notificationIcon = (fixture.debugElement.query(By.css('.row'))
        .nativeElement as HTMLDivElement).children[1].querySelector('img');
      expect(notificationIcon).not.toBeNull();
    });

    it('should show icon left of parent if iconPosition is left', () => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.notificationOption = createMEPCellNotification({
        iconMode: 'image',
        iconImageUrl: 'icon.svg',
        iconPosition: 'left',
        visible: true,
      });
      fixture.detectChanges();

      const notificationIcon = (fixture.debugElement.query(By.css('.row'))
        .nativeElement as HTMLDivElement).children[0].querySelector('img');
      expect(notificationIcon).not.toBeNull();
    });

    it('should show icon with default cell notification option', () => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.notificationOption = createMEPCellNotification({
        visible: true,
        notificationCssClass: 'notification notification1',
      });
      fixture.detectChanges();

      const notificationRow = fixture.debugElement.query(By.css('.row'));
      const notificationIcon = (notificationRow.nativeElement as HTMLDivElement).children[0].querySelector('i');

      expect((notificationRow.nativeElement as HTMLDivElement).classList).toContain('notification');
      expect((notificationRow.nativeElement as HTMLDivElement).classList).toContain('notification1');
      expect(notificationIcon).not.toBeNull();
      expect(notificationIcon.className).toContain('ticons ticons-priority_high');
    });

    it('should set the notification icon title if tooltip configured', () => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.notificationOption = createMEPCellNotification({
        iconMode: 'image',
        iconImageUrl: 'icon.svg',
        notificationCssClass: 'notification',
        visible: true,
        tooltip: 'tooltip',
      });
      fixture.detectChanges();

      const notificationIcon = fixture.debugElement.query(By.css('.col-auto')).nativeElement as HTMLDivElement;

      expect(notificationIcon.title).toContain('tooltip');
    });

    it('should NOT set the notification icon title if tooltip is not configured', () => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.notificationOption = createMEPCellNotification({
        iconMode: 'image',
        iconImageUrl: 'icon.svg',
        notificationCssClass: 'notification',
        visible: true,
      });
      fixture.detectChanges();

      const notificationIcon = fixture.debugElement.query(By.css('.col-auto')).nativeElement as HTMLDivElement;

      expect(notificationIcon.title).toEqual('');
    });
  });
});
