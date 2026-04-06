import { ComponentFixture, TestBed } from "@angular/core/testing";
import { InfoModalComponent } from "./info-modal.component";
import { CUSTOM_ELEMENTS_SCHEMA, EventEmitter, NO_ERRORS_SCHEMA } from "@angular/core";

describe('InfoModalComponent', () => {
  let component: InfoModalComponent;
  let fixture: ComponentFixture<InfoModalComponent>;
  let modalElement: EleemntRef;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [InfoModalComponent],
      imports: [],
      providers: [],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(InfoModalComponent);
    component = fixture.componentInstance;

    component.submitEvent = new EventEmitter<any>();
    component.cancelEvent = new EventEmitter<any>();
    component.openModalEvent = new EventEmitter<void>();

    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should open the modal when openModalEvent is emitted', async () => {
    const dialog = document.createElement('dialog');
    dialog.id = 'infoModal';
    dialog.showModal = jest.fn();
    document.body.appendChild(dialog);

    component['modalElement'] = {
      nativeElement: {
        componentOnReady: jest.fn().mockResolvedValue(true)
      }
    } as any;

    component.openModalEvent.emit();
    await fixture.whenStable();

    expect(dialog.showModal).toHaveBeenCalled();
    dialog.remove();
  });

  it('should emit submitEvent and close modal when primaryBtnClick is clicked', () => {
    const dialog = document.createElement('dialog');
    dialog.id = 'infoModal';
    dialog.close = jest.fn();
    document.body.appendChild(dialog);

    const submitEventSpy = jest.spyOn(component.submitEvent, 'emit');
    component.primaryBtnClick();

    expect(submitEventSpy).toHaveBeenCalled();
    expect(dialog.close).toHaveBeenCalled();
    dialog.remove();
  });

  it('should emit cancelEvent and close modal when secondaryBtnClick is clicked', () => {
    const dialog = document.createElement('dialog');
    dialog.id = 'infoModal';
    dialog.close = jest.fn();
    document.body.appendChild(dialog);

    const cancelEventSpy = jest.spyOn(component.cancelEvent, 'emit');
    component.secondaryBtnClick();

    expect(cancelEventSpy).toHaveBeenCalled();
    expect(dialog.close).toHaveBeenCalled();
    dialog.remove();
  });
});
