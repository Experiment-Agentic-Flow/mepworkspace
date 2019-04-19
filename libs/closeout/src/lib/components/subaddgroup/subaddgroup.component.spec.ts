import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { CloseoutFacade } from '@hcworkspace/persist';
import { SubaddgroupComponent } from './subaddgroup.component'
import { DevExtremeModule } from 'devextreme-angular';
import { of } from 'rxjs';

describe('SubaddgroupComponent', () => {
  let component: SubaddgroupComponent;
  let fixture: ComponentFixture<SubaddgroupComponent>;
  let closeoutFacadeStub: CloseoutFacade;
  closeoutFacadeStub = <any> {
    sub$: of(),
    updateSub() {}
  }

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SubaddgroupComponent ],
      imports: [DevExtremeModule],
      providers: [
        {provide: CloseoutFacade, useFactory: () => closeoutFacadeStub}
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SubaddgroupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
