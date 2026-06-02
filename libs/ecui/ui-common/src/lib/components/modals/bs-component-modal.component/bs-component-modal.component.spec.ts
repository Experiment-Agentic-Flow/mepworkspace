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

  beforeEach(async () => {
    jest.clearAllMocks();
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

  describe('show', () => {
    it('should call jQuery modal when show is called with closeClickOutside true', () => {
      component.closeClickOutside = true;
      component.show();
      expect(jestMockModal).toHaveBeenCalledTimes(1);
    });

    it('should call jQuery modal when show is called with closeClickOutside false', () => {
      component.closeClickOutside = false;
      component.show();
      expect(jestMockModal).toHaveBeenCalledTimes(1);
    });

    it('should call jQuery modal when show is called with modalDialog false', () => {
      component.modalDialog = false;
      component.show();
      expect(jestMockModal).toHaveBeenCalledTimes(1);
    });
  });

  describe('hide', () => {
    it('should call jQuery modal hide when hide is called', () => {
      component.hide();
      expect(jestMockModal).toHaveBeenCalledTimes(1);
    });
  });

  describe('onKeyUpHandler', () => {
    it('should emit onKeyUp event when onKeyUpHandler is called', () => {
      const emitSpy = jest.spyOn(component.onKeyUp, 'emit');
      const event = new KeyboardEvent('keyup', { key: 'Escape' });
      component.onKeyUpHandler(event);
      expect(emitSpy).toHaveBeenCalledWith(event);
    });
  });

  describe('init', () => {
    it('should execute without error when init is called with data', () => {
      expect(() => component.init({ someData: true })).not.toThrow();
    });
  });

  describe('ngOnDestroy', () => {
    it('should remove modal-backdrop elements when component is destroyed', () => {
      const backdrop = document.createElement('div');
      backdrop.className = 'modal-backdrop show';
      document.body.appendChild(backdrop);

      component.ngOnDestroy();

      const remaining = document.getElementsByClassName('modal-backdrop show');
      expect(remaining.length).toBe(0);
    });
  });

});
