import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { BreakremoveComponent } from './breakremove.component';
import { CloseoutFacade } from '@hcworkspace/persist';
import { of } from 'rxjs';
describe('BreakremoveComponent', () => {
  let component: BreakremoveComponent;
  let fixture: ComponentFixture<BreakremoveComponent>;
  const closeoutFacade = <any>{
  };
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ BreakremoveComponent ],
      providers: [
        { provide: CloseoutFacade, useFactory: () => closeoutFacade }
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BreakremoveComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
