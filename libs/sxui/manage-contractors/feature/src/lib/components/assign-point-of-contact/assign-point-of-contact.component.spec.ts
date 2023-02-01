import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ManageContractorsFacade } from '@hcworkspace/sxui/manage-contractors/data-access';
import { MockService } from 'ng-mocks';

import { AssignPointOfContactComponent } from './assign-point-of-contact.component';

describe('AssignPointOfContactComponent', () => {
  let component: AssignPointOfContactComponent;
  let fixture: ComponentFixture<AssignPointOfContactComponent>;

  beforeEach(async () => {
    const manageContractorsFacadeStub = MockService(ManageContractorsFacade, {
      openAssignPopUp: () => {},
      closeAssignPopUp: () => {},
    });
    await TestBed.configureTestingModule({
      declarations: [ AssignPointOfContactComponent ],
      providers: [
        { provide: ManageContractorsFacade, useFactory: () => manageContractorsFacadeStub }
      ],
    })
    .compileComponents();

    fixture = TestBed.createComponent(AssignPointOfContactComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('deleteUser', () => {
    it(`should delete user`, () => {
      const fixture = TestBed.createComponent(AssignPointOfContactComponent);
      const component = fixture.componentInstance;

      component.deleteUser(1);
    });
  });
});
