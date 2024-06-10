import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TrimbleItemLibraryContainerComponent } from './trimble-item-library-container.component';
import { SharedContentUnifiedSearchFeatureModule } from '@hcworkspace/shared/content/unified-search/feature';
import { MockModule } from 'ng-mocks';
import { CommonModule } from '@angular/common';

describe('TrimbleItemLibraryContainerComponent', () => {
  let component: TrimbleItemLibraryContainerComponent;
  let fixture: ComponentFixture<TrimbleItemLibraryContainerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TrimbleItemLibraryContainerComponent,
      ],
    }).compileComponents();

    TestBed.overrideComponent(TrimbleItemLibraryContainerComponent, {
      set: {
        imports: [
          CommonModule,
          MockModule(SharedContentUnifiedSearchFeatureModule)
        ],
      },
    });

    fixture = TestBed.createComponent(TrimbleItemLibraryContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
