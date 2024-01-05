import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PointOfContactListComponent } from './point-of-contact-list.component';
import { SimpleChanges } from '@angular/core';

describe('PointOfContactListComponent', () => {
  let component: PointOfContactListComponent;
  let fixture: ComponentFixture<PointOfContactListComponent>;
  const mockUser1 = {
    userName: 'User Name 1',
    notificationFlag: true,
    attachmentFlag: false,
    id: 1,
    imageSrc: '/assets/images/profile.svg'
  };
  const mockUser2 = {
    userName: 'User Name 2',
    notificationFlag: false,
    attachmentFlag: true,
    id: 2,
    imageSrc: '/assets/images/profile.svg'
  };
  const basPath = '/assets/images/';
  const mockUserList = [mockUser1, mockUser2];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PointOfContactListComponent]
    })
      .compileComponents();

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
      component.userList = mockUserList;
      component.deleteUser(1);
      expect(component.userList.length).toEqual(1);
    });
  });

  describe('getNotificationImageUrl', () => {
    const cases = [{ ...mockUser1, expectedUrl: basPath + 'active-notification.svg' }, {
      ...mockUser2,
      expectedUrl: basPath + 'notification.svg'
    }];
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
    const cases = [{ ...mockUser2, expectedUrl: basPath + 'active-attachment.svg' }, {
      ...mockUser1,
      expectedUrl: basPath + 'attachment.svg'
    }];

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
    it('should send notification', () => {
      const fixture = TestBed.createComponent(PointOfContactListComponent);
      const component = fixture.componentInstance;
      const result = component.onClickNotification(mockUser1);
      expect(result).toBeFalse
    })
  })

  describe('onClickAttachment', () => {
    it('should click on attachment', () => {
      const fixture = TestBed.createComponent(PointOfContactListComponent);
      const component = fixture.componentInstance;
      component.onClickAttachment(mockUser2);
    });
  });

  describe('ngOnChanges', () => {
    it('should emit updatedUserList when userList changes', () => {
      const userListChanges: SimpleChanges = {
        userList: {
          previousValue: [],
          currentValue: [mockUser1],
          isFirstChange: () => false,
          firstChange: false
        }
      };

      spyOn(component.updatedUserList, 'emit');

      component.ngOnChanges(userListChanges);

      expect(component.updatedUserList.emit).toHaveBeenCalled();
    });

    it('should not emit updatedUserList when userList does not change', () => {
      const userListChanges: SimpleChanges = {
        userList: {
          previousValue: [],
          currentValue: [],
          isFirstChange: () => false,
          firstChange: false
        }
      };

      spyOn(component.updatedUserList, 'emit');

      component.ngOnChanges(userListChanges);

      expect(component.updatedUserList.emit).not.toHaveBeenCalled();
    });
  });
});
