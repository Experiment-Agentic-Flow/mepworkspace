import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { createMEPCellNotification } from '../options/mep-cell-notification-options';
import { MEPCellNotificationDirective } from './mep-cell-notification.directive';

@Component({
  template: `
    <div mepCellNotification [showNotification]="showNotification" [notificationOption]="notificationOption">0.000</div>
  `,
})
class WrapperComponent {
  showNotification = true;
  notificationOption = createMEPCellNotification();
}
describe('MEPCellNotificationDirective', () => {
  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [CommonModule],
        declarations: [WrapperComponent, MEPCellNotificationDirective],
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
    it('should not show icon if showNotification is false', () => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.showNotification = false;
      component.notificationOption = createMEPCellNotification({
        iconMode: 'image',
        iconImageUrl: './assets/images/warning-notification.svg',
        iconPosition: 'left',
      });
      fixture.detectChanges();

      const notificationIcon = fixture.debugElement.query(By.css('img'));

      expect(notificationIcon).toBeNull();
    });

    it('should not set the notification class if showNotification is false', () => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.showNotification = false;
      component.notificationOption = createMEPCellNotification({
        iconMode: 'image',
        iconImageUrl: './assets/images/warning-notification.svg',
        iconPosition: 'left',
        notificationCssClass: 'missing-notification',
      });
      fixture.detectChanges();

      const notificationRow = fixture.debugElement.query(By.css('.row')).nativeElement as HTMLDivElement;

      expect(notificationRow.classList).not.toContain('missing-notification');
    });

    it('should not show icon if noticationOption is undefined', () => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.showNotification = true;
      component.notificationOption = undefined;
      fixture.detectChanges();

      const notificationIcon = fixture.debugElement.query(By.css('img'));

      expect(notificationIcon).toBeNull();
    });

    it('should show icon if showNotification is true', () => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.showNotification = true;
      component.notificationOption = createMEPCellNotification({
        iconMode: 'image',
        iconImageUrl: './assets/images/warning-notification.svg',
        iconPosition: 'left',
      });
      fixture.detectChanges();

      const notificationIcon = fixture.debugElement.query(By.css('img')).nativeElement as HTMLImageElement;

      expect(notificationIcon).not.toBeNull();
      expect(notificationIcon.src).toContain('/assets/images/warning-notification.svg');
    });

    it('should set the notification class if showNotification is true', () => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.showNotification = true;
      component.notificationOption = createMEPCellNotification({
        iconMode: 'image',
        iconImageUrl: './assets/images/warning-notification.svg',
        iconPosition: 'left',
        notificationCssClass: 'missing-notification',
      });
      fixture.detectChanges();

      const notificationRow = fixture.debugElement.query(By.css('.row')).nativeElement as HTMLDivElement;

      expect(notificationRow.classList).toContain('missing-notification');
    });

    it('should show icon right of parent if iconPosition is right', () => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.showNotification = true;
      component.notificationOption = createMEPCellNotification({
        iconMode: 'image',
        iconImageUrl: './assets/images/warning-notification.svg',
        iconPosition: 'right',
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

      component.showNotification = true;
      component.notificationOption = createMEPCellNotification({
        iconMode: 'image',
        iconImageUrl: './assets/images/warning-notification.svg',
        iconPosition: 'left',
      });
      fixture.detectChanges();

      const notificationIcon = (fixture.debugElement.query(By.css('.row'))
        .nativeElement as HTMLDivElement).children[0].querySelector('img');
      expect(notificationIcon).not.toBeNull();
    });

    it("should assign host element's inner text as notification row title", () => {
      const fixture = TestBed.createComponent(WrapperComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.showNotification = true;
      component.notificationOption = createMEPCellNotification({
        iconMode: 'image',
        iconImageUrl: './assets/images/warning-notification.svg',
        iconPosition: 'left',
      });
      fixture.detectChanges();

      const notificationRow = fixture.debugElement.query(By.css('.row')).query(By.css('.col'))
        .nativeElement as HTMLDivElement;
      expect(notificationRow.title).toEqual('0.000');
    });
  });
});
