import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { ModalAddNewComponent } from './modal-add-new.component';
import { TranslocoTestingModule } from '@ngneat/transloco';

describe('ModalAddNewComponent', () => {
  let component: ModalAddNewComponent;
  let fixture: ComponentFixture<ModalAddNewComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [ TranslocoTestingModule ],
      declarations: [ ModalAddNewComponent ]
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
