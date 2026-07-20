import { subHours, subDays } from 'date-fns';
import { provideZoneChangeDetection } from '@angular/core';
import { MEPLastEditComponent } from './last-edit.component';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { ComponentFixture, TestBed, discardPeriodicTasks, fakeAsync, tick } from '@angular/core/testing';

describe('lastTimeEdited', () => {
  let component: MEPLastEditComponent;
  let fixture: ComponentFixture<MEPLastEditComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
      ],
      declarations: [MEPLastEditComponent],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();

    fixture = TestBed.createComponent(MEPLastEditComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnChanges', () => {
    it('should call lastTimeEdited method', () => {
      spyOn(component, 'lastTimeEdited');
      component.ngOnChanges();
      expect(component.lastTimeEdited).toHaveBeenCalledTimes(1);
    });

    it('should set interval', fakeAsync(() => {
      spyOn(component, 'lastTimeEdited');
      component.ngOnChanges();
      tick(60000);
      expect(component.lastTimeEdited).toHaveBeenCalledTimes(2);
      discardPeriodicTasks();
    }));
  });

  describe('ngOnDestroy', () => {
    it('should clear interval', () => {
      spyOn(window, 'clearInterval');

      component.updateInterval = setInterval(() => {}, 1000);

      component.ngOnDestroy();

      expect(clearInterval).toHaveBeenCalledWith(component.updateInterval);
    });

    it('should not clear interval on destroy if updateInterval is not set', () => {
      spyOn(window, 'clearInterval');

      component.ngOnDestroy();

      expect(clearInterval).not.toHaveBeenCalled();
    });
  });

  describe('lastTimeEdited', () => {
    it('should set editedBy to null if modifiedBy is null', () => {
      component.modifiedBy = null;
      component.lastTimeEdited();
      expect(component.editedBy).toBeNull();
    });

    it('should set editedBy', () => {
      component.modifiedBy = 'User1';
      component.lastTimeEdited();
      expect(component.modifiedBy).toEqual('User1');
    });

    it('should set timeAgo to null if lastModifiedDate is null', () => {
      component.lastModifiedDate = null;
      component.lastTimeEdited();
      expect(component.timeAgo).toBeNull();
    });

    it('should set timeAgo to "minutes ago" format if lastModifiedDate is within the last hour', () => {
      const transloco = TestBed.inject(TranslocoService);
      spyOn(transloco, 'translate').and.returnValue('minutes ago');
      component.lastModifiedDate = new Date();
      component.lastTimeEdited();
      expect(component.timeAgo).toContain('minutes ago');
    });

    it('should set timeAgo to "h:mm a" format if lastModifiedDate is within the last day but more than an hour ago', () => {
      component.lastModifiedDate = subHours(new Date(), 2);
      component.lastTimeEdited();
      expect(component.timeAgo).toMatch(/\d{1,2}:\d{2} (AM|PM)/);
    });

    it('should set timeAgo to "Yesterday h:mm a" format if lastModifiedDate is within the last two days but more than a day ago', () => {
      component.lastModifiedDate = subDays(new Date(), 1);
      component.lastTimeEdited();
      expect(component.timeAgo).toContain('Yesterday');
    });

    it('should set timeAgo to "EEE h:mm a" format if lastModifiedDate is within the last week but more than two days ago', () => {
      component.lastModifiedDate = subDays(new Date(), 3);
      component.lastTimeEdited();
      expect(component.timeAgo).toMatch(/\w{3} \d{1,2}:\d{2} (AM|PM)/);
    });

    it('should set timeAgo to "MMM d, h:mm a" format if lastModifiedDate is within the current year but more than a week ago', () => {
      component.lastModifiedDate = subDays(new Date(), 8);
      component.lastTimeEdited();
      expect(component.timeAgo).toMatch(/\w{3} \d{1,2}, \d{1,2}:\d{2} (AM|PM)/);
    });

    it('should set timeAgo to "MMM d, yyyy, h:mm a" format if lastModifiedDate is not within the current year', () => {
      component.lastModifiedDate = subDays(new Date(), 365);
      component.lastTimeEdited();
      expect(component.timeAgo).toMatch(/\w{3} \d{1,2}, \d{4}, \d{1,2}:\d{2} (AM|PM)/);
    });
  });

  describe('shouldDisplayLastEdit', () => {
    it('should return false if lastModifiedDate is null', () => {
      component.editedBy = null;
      expect(component.shouldDisplayLastEdit()).toBeFalse();
    });

    it('should return false if modifiedBy is null', () => {
      component.editedBy = null;
      expect(component.shouldDisplayLastEdit()).toBeFalse();
    });

    it('should return true if lastModifiedDate and modifiedBy are not null', () => {
      component.lastModified = new Date();
      component.editedBy = 'Test User';
      expect(component.shouldDisplayLastEdit()).toBeTrue();
    });
  });
});
