import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { FinallabordetailComponent } from './finallabordetail.component';
import { CloseoutFacade } from '@hcworkspace/persist';
import { of } from 'rxjs';

describe('FinallabordetailComponent', () => {
  let component: FinallabordetailComponent;
  let fixture: ComponentFixture<FinallabordetailComponent>;
  let closeoutFacadeStub: CloseoutFacade;
  closeoutFacadeStub = <any> {
    subGroups$: of(),
    updateSub() {}
  }
  
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ FinallabordetailComponent ],
       providers: [
        {provide: CloseoutFacade, useFactory: () => closeoutFacadeStub}
      ],
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FinallabordetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
