import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SubgrouplistComponent } from './subgrouplist.component';
import { MockComponent } from 'ng-mocks';
import { SubparentaddgroupComponent } from '../subparentaddgroup/subparentaddgroup.component';
import { DevExtremeModule } from 'devextreme-angular';
import { SubgroupComponent } from '../subgroup/subgroup.component';
import { SubaddquoteComponent } from '../subaddquote/subaddquote.component';
import { SubquotelistComponent } from '../subquotelist/subquotelist.component';
import { SubgroupfooterComponent } from '../subgroupfooter/subgroupfooter.component';
import { CloseoutFacade } from '@hcworkspace/persist';
import { of } from 'rxjs';

describe('SubgrouplistComponent', () => {
  let component: SubgrouplistComponent;
  let fixture: ComponentFixture<SubgrouplistComponent>;
  let closeoutFacadeStub: CloseoutFacade;


  closeoutFacadeStub = <any> {
    subGroups$: of(),
    updateSub() {}
  }
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [DevExtremeModule],
      providers: [
        {provide: CloseoutFacade, useFactory: () => closeoutFacadeStub}
      ],
      declarations: [ SubgrouplistComponent,
      MockComponent(SubparentaddgroupComponent),
      MockComponent(SubgroupComponent),
      MockComponent(SubaddquoteComponent),
      MockComponent(SubquotelistComponent),
      MockComponent(SubgroupfooterComponent)
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SubgrouplistComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
