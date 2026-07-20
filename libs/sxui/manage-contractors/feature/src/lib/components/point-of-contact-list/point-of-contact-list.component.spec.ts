import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideZoneChangeDetection } from '@angular/core';
import { PointOfContactListComponent } from './point-of-contact-list.component';

describe('PointOfContactListComponent', () => {
  let component: PointOfContactListComponent;
  let fixture: ComponentFixture<PointOfContactListComponent>;
  const mockUser1 = {
    userName: 'User Name 1',
    notificationFlag: true,
    attachmentFlag: false,
    id: 1,
    imageSrc: '/assets/images/profile.svg',
  };

  const mockUser2 = {
    userName: 'User Name 2',
    notificationFlag: false,
    attachmentFlag: true,
    id: 2,
    imageSrc: '/assets/images/profile.svg',
  };
  const basPath = '/assets/images/';

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PointOfContactListComponent],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();

    fixture = TestBed.createComponent(PointOfContactListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('deleteUser', () => {
    it(`should delete user`, () => {
      const fixture = TestBed.createComponent(PointOfContactListComponent);
      const component = fixture.componentInstance;
      const deleteUserEmitSpy = spyOn(component.onUserDelete, 'emit');
      const mockUserId = 123456;
      component.deleteUser(mockUserId);

      expect(deleteUserEmitSpy).toHaveBeenCalledWith(mockUserId);
    });
  });

  describe('getNotificationImageUrl', () => {
    const cases = [
      { ...mockUser1, expectedUrl: basPath + 'active-notification.svg' },
      {
        ...mockUser2,
        expectedUrl: basPath + 'notification.svg',
      },
    ];
    cases.forEach((testData) => {
      it(`should get the correct image url for flag ${testData.notificationFlag}`, () => {
        const fixture = TestBed.createComponent(PointOfContactListComponent);
        const component = fixture.componentInstance;
        spyOn(component, 'getNotificationImageUrl').and.callThrough();
        const result = component.getNotificationImageUrl(testData);

        expect(result).toEqual(testData.expectedUrl);
      });
    });
  });

  describe('getAttachmentImageUrl', () => {
    const basPath = '/assets/images/';
    const cases = [
      { ...mockUser2, expectedUrl: basPath + 'active-attachment.svg' },
      {
        ...mockUser1,
        expectedUrl: basPath + 'attachment.svg',
      },
    ];

    cases.forEach((testData) => {
      it(`should get the correct image url for flag ${testData.attachmentFlag}`, () => {
        const fixture = TestBed.createComponent(PointOfContactListComponent);
        const component = fixture.componentInstance;
        spyOn(component, 'getAttachmentImageUrl').and.callThrough();
        const result = component.getAttachmentImageUrl(testData);

        expect(result).toEqual(testData.expectedUrl);
      });
    });
  });

  describe('onClickNotification', () => {
    it('should toggle notificationFlag and emit updated user settings', () => {
      const fixture = TestBed.createComponent(PointOfContactListComponent);
      const component = fixture.componentInstance;

      const changedUserSetting = { ...mockUser1, notificationFlag: false };

      spyOn(component.onUserSettingsChange, 'emit');

      component.onClickNotification(mockUser1);

      expect(changedUserSetting.notificationFlag).toBe(false);

      expect(changedUserSetting.attachmentFlag).toBe(false);

      expect(component.onUserSettingsChange.emit).toHaveBeenCalledWith(changedUserSetting);
    });
  });

  describe('onClickAttachment', () => {
    it('should click on attachment', () => {
      const mutableMockUser = { ...mockUser1 };

      component.onClickAttachment(mutableMockUser);

      expect(mutableMockUser.attachmentFlag).toBe(true);

      component.onClickAttachment(mutableMockUser);

      expect(mutableMockUser.attachmentFlag).toBe(false);
    });
  });
});
