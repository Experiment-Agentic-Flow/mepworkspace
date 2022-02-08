import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';

import { TakeoffAddAssemblyComponent } from './takeoff-add-assembly.component';

describe('TakeoffAddAssemblyComponent', () => {
  let component: TakeoffAddAssemblyComponent;
  let fixture: ComponentFixture<TakeoffAddAssemblyComponent>;

  const estimateTakeoffFacadeStub = MockService(EstimateTakeoffFacade, {
    selectedLineItem$: of(),
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TakeoffAddAssemblyComponent ],
      providers: [
        { provide: EstimateTakeoffFacade, useFactory: () => estimateTakeoffFacadeStub },
      ],
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffAddAssemblyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
