import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { BsComponentModalComponent } from './bs-component-modal.component';

const jestMockModal = jest.fn();

jest.mock('jquery', () => {
  return {
    __esModule: true,
    default: jest.fn(() => {
      return {
        modal: jest.fn(() => {
          jestMockModal();
        }),
      };
    }),
  };
});


describe('BsComponentModalComponent', () => {
  let component: BsComponentModalComponent;
  let fixture: ComponentFixture<BsComponentModalComponent>;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [BsComponentModalComponent],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BsComponentModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('general', () => {
    it('should show and hide modal dialog', () => {
      component.closeClickOutside = true;
      component.show();

      // Updated the tests to mock jquery and to check only that jquery.modal() is called
      const element = document.getElementById(component.id);
      expect(element).toBeTruthy();
      expect(jestMockModal).toHaveBeenCalledTimes(1);

      component.closeClickOutside = false;
      component.show();
      expect(jestMockModal).toHaveBeenCalledTimes(2);

      component.modalDialog = false;
      component.show();
      expect(jestMockModal).toHaveBeenCalledTimes(3);

      component.hide();
      expect(jestMockModal).toHaveBeenCalledTimes(4);
    });
  });

});
