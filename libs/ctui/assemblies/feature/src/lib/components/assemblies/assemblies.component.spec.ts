import { MockService, MockComponent } from 'ng-mocks';
import { AssembliesGridConfig } from './configuration/assemblies-grid-config';
/* tslint:disable:no-unused-variable */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AssembliesComponent } from './assemblies.component';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MEPGridOptions, MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';

describe('AssembliesComponent', () => {
  let component: AssembliesComponent;
  let fixture: ComponentFixture<AssembliesComponent>;

  beforeEach(async () => {
    const mockGridOptions = <MEPGridOptions>{
      columns: [{ dataField: 'name' }, { dataField: 'distributorId' }],
      toolbarOptions: <any>{},
    };
    const gridConfigStub = MockService(AssembliesGridConfig, {
      getGridOptions: () => {
        return mockGridOptions;
      },
    });

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [AssembliesComponent, MockComponent(MEPGridComponent)],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: AssembliesGridConfig, useFactory: () => gridConfigStub },
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AssembliesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
