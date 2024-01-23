import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { HcuiSharedLegacyUiModule } from '@hcworkspace/hcui/shared/ui';
import { SubgroupComponent } from './subgroup.component';
import { SubContractorGroup } from '@hcworkspace/hcui/closeout/data-access';
import { FormsModule } from '@angular/forms';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockModule } from 'ng-mocks';

describe('SubgroupComponent', () => {
  let component: SubgroupComponent;
  let fixture: ComponentFixture<SubgroupComponent>;
  let foo: SubContractorGroup;

  foo = { id: '',
    name: '',
    subtotal: 0,
    tax: 0,
    markup: 0,
    overhead: 9,
    calculated: true,
    subContractors: null,
    total: 0,
    deleted: false
  };

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports:[ 
        DevextremeTestDoublesModule, 
        FormsModule, 
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
       
      ],
      declarations: [ SubgroupComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SubgroupComponent);
    component = fixture.componentInstance;
    component.subGroup = foo;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
