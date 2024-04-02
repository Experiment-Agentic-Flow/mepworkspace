import { subHours, subDays } from 'date-fns';
import { MEPLastEditComponent } from './last-edit.component';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule, TranslocoLocaleService } from '@ngneat/transloco-locale';
import { ComponentFixture, TestBed } from '@angular/core/testing';

describe('lastTimeEdited', () => {
  let component: MEPLastEditComponent;
  let fixture: ComponentFixture<MEPLastEditComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MEPLastEditComponent],
      providers: [
        { provide: TranslocoService, useValue: { translate: () => { return '' } } },
      ],
    }).compileComponents();

  
    fixture = TestBed.createComponent(MEPLastEditComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set editedBy to " " if it is null', () => {
    component.modifiedBy = null;
    component.lastTimeEdited();
    expect(component.editedBy).toEqual('');
  });

  it('should set timeAgo to "-" if lastModifiedDate is null', () => {
    component.lastModifiedDate = null;
    component.lastTimeEdited();
    expect(component.timeAgo).toEqual('-');
  });

  it('should set timeAgo to "minutes ago" format if lastModifiedDate is within the last hour', () => {
    const transloco = TestBed.inject(TranslocoService);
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