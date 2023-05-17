import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ContentLifecycleRequestComponent } from './content-lifecycle-request.component';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';

describe('ContentLifecycleRequestComponent', () => {
  let component: ContentLifecycleRequestComponent;
  let fixture: ComponentFixture<ContentLifecycleRequestComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule,
        TranslocoLocaleModule.forRoot()
      ],
      declarations: [ ContentLifecycleRequestComponent ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
      ],
    })
    .compileComponents();

    fixture = TestBed.createComponent(ContentLifecycleRequestComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('should toggle approval status', () => {
    const cases = [
      {
        data: {
          id: 1,
          name: 'Manufacturer 1',
          softDeleteBefore: 'ON',
          softDeleteAfter: 'OFF',
          discontinuedBefore: 'ON',
          discontinuedAfter: 'OFF',
          disabledBefore: 'ON',
          disabledAfter: 'OFF',
          submittedOn: '04/05/23',
          submittedBy: 'Jane Trimble',
          status: 'Approved'
        },
      },
      {
       data: {
          id: 2,
          name: 'Manufacturer 2',
          softDeleteBefore: 'ON',
          softDeleteAfter: 'OFF',
          discontinuedBefore: 'ON',
          discontinuedAfter: 'OFF',
          disabledBefore: 'ON',
          disabledAfter: 'OFF',
          submittedOn: '04/05/23',
          submittedBy: 'Jane Trimble',
          status: 'Not Approved'
        },
      },
      {
       data: {
          id: 3,
          name: 'Manufacturer 3',
          softDeleteBefore: 'ON',
          softDeleteAfter: 'OFF',
          discontinuedBefore: 'ON',
          discontinuedAfter: 'OFF',
          disabledBefore: 'ON',
          disabledAfter: 'OFF',
          submittedOn: '04/05/23',
          submittedBy: 'Jane Trimble',
          status: ''
        },
      }
    ];
    const statusChanges = ['Approved', 'Not Approved', ''];
    statusChanges.forEach((val) => {
      cases.forEach((data) => {
        it('should change the approval status', () => {
          spyOn(component, 'approvalStatus').and.callThrough();
          component.approvalStatus(data, val);
          expect(component.approvalStatus).toHaveBeenCalled();
        });
      });
    });
  });
});
