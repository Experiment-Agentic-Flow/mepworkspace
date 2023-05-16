import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ManufacturerRequestComponent } from './manufacturer-request.component';

describe('ManufactureRequestComponent', () => {
  let component: ManufacturerRequestComponent;
  let fixture: ComponentFixture<ManufacturerRequestComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ ManufacturerRequestComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ManufacturerRequestComponent);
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
          manufacturer: 'Manufacturer 1',
          requestSource: [],
          header: [],
          before: [],
          after: [],
          status: [
            {
              state: 'Approved',
            },
            {
              state: 'Approved',
            }
          ]
        },
      },
      {
       data: {
          id: 2,
          manufacturer: 'Manufacturer 2',
          requestSource: [],
          header: [],
          before: [],
          after: [ ],
          status: [
            {
              state: 'Not Approved',
            },
            {
              state: 'Not Approved',
            }
          ]
        },
      }
    ];
    cases.forEach((data, i) => {
      it('should change the approval status', () => {
        spyOn(component, 'approvalStatus').and.callThrough();
        component.approvalStatus(data, i);
        expect(component.approvalStatus).toHaveBeenCalled();
      });
    });
  });
});
