import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { ModalAddNewComponent } from './modal-add-new.component';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { NgbModalModule, NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

describe('ModalAddNewComponent', () => {
  let component: ModalAddNewComponent;
  let fixture: ComponentFixture<ModalAddNewComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [ TranslocoTestingModule, NgbModalModule ],
      declarations: [ ModalAddNewComponent ],
      providers: [ NgbActiveModal ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ModalAddNewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
