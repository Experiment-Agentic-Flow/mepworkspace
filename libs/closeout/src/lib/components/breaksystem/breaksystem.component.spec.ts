import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { DevextremeTestDoublesModule } from "@hcworkspace/devextreme-test-doubles";
import { BreaksystemComponent } from './breaksystem.component';
import { CloseoutFacade } from '@hcworkspace/persist';
import { of } from 'rxjs';
describe('BreaksystemComponent', () => {
  let component: BreaksystemComponent;
  let fixture: ComponentFixture<BreaksystemComponent>;
  const closeoutFacade = <any>{
    get breakdown$() {
      return of();
    } 
  };
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ BreaksystemComponent ],
      imports: [DevextremeTestDoublesModule],
      providers: [
        { provide: CloseoutFacade, useFactory: () => closeoutFacade }
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BreaksystemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
