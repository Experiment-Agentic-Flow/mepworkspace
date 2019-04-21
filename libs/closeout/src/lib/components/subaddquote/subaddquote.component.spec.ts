import { async, ComponentFixture, TestBed } from '@angular/core/testing';
 
import { SubaddquoteComponent } from './subaddquote.component';
import { DevExtremeModule } from 'devextreme-angular';
import { CloseoutFacade } from '@hcworkspace/persist';
import { of } from 'rxjs';

describe('SubaddquoteComponent', () => {
  let component: SubaddquoteComponent;
  let fixture: ComponentFixture<SubaddquoteComponent>;
  let closeoutFacadeStub: CloseoutFacade;
  closeoutFacadeStub = <any> {
    sub$: of(),
    updateSub() {}
  }
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [DevExtremeModule],
      declarations: [ SubaddquoteComponent ],
      providers: [
        {provide: CloseoutFacade, useFactory: () => closeoutFacadeStub}
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SubaddquoteComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
