import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PointOfContactListComponent } from './point-of-contact-list.component';

describe('PointOfContactListComponent', () => {
  let component: PointOfContactListComponent;
  let fixture: ComponentFixture<PointOfContactListComponent>;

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
      component.userList = [{
        userName: 'User Name 1',
        notificationFlag: false,
        attachmentFlag: false,
        id: 1,
        imageSrc: '/assets/images/profile.svg',
      }, {
        userName: 'User Name 2',
        notificationFlag: false,
        attachmentFlag: false,
        id: 2,
        imageSrc: '/assets/images/profile.svg',
      }];

      component.deleteUser(1);
      expect(component.userList.length).toEqual(1);
    });
  });

  describe('getNotificationImageUrl', () => {
    const basPath = '/assets/images/'
    const cases = [
      {
        userName: 'User Name 1',
        notificationFlag: false,
        attachmentFlag: false,
        id: 1,
        imageSrc: '/assets/images/profile.svg',
        expectedUrl: basPath + 'notification.svg'
      },
      {
        userName: 'User Name 2',
        notificationFlag: true,
        attachmentFlag: false,
        id: 2,
        imageSrc: '/assets/images/profile.svg',
        expectedUrl: basPath + 'active-notification.svg'
      }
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
    const basPath = '/assets/images/'
    const cases = [
      {
        userName: 'User Name 1',
        notificationFlag: false,
        attachmentFlag: false,
        id: 1,
        imageSrc: '/assets/images/profile.svg',
        expectedUrl: basPath + 'attachment.svg'
      },
      {
        userName: 'User Name 2',
        notificationFlag: false,
        attachmentFlag: true,
        id: 2,
        imageSrc: '/assets/images/profile.svg',
        expectedUrl: basPath + 'active-attachment.svg'
      }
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
    it('should send notification', () => {
      const fixture = TestBed.createComponent(PointOfContactListComponent);
      const component = fixture.componentInstance;
      const mockData = {
        userName: 'User Name 1',
        notificationFlag: true,
        attachmentFlag: false,
        id: 1,
        imageSrc: '/assets/images/profile.svg',
      }

      const result = component.onClickNotification(mockData);
      expect(result).toBeFalse
    })
  })

  describe('onClickAttachment', () => {
    it('should click on attachment', () => {
      const fixture = TestBed.createComponent(PointOfContactListComponent);
      const component = fixture.componentInstance;
      const mockData = {
        userName: 'User Name 1',
        notificationFlag: false,
        attachmentFlag: true,
        id: 1,
        imageSrc: '/assets/images/profile.svg',
      }

      component.onClickAttachment(mockData)
    })
  })
});
