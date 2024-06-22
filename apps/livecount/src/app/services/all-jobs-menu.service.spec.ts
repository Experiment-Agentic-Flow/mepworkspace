import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { MenuDefinition } from '../menu/menu-definition';
import { AllJobsMenuService } from './all-jobs-menu.service';
import { Menu } from '@hcworkspace/shared/application/navigation/model';

describe('AllJobsMenuService', () => {
  const menuDefinitionStub = {
    allEstimates() {
      return { id: 'menuAllEstimates' } as Menu;
    },
  };

  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [
        AllJobsMenuService,
      //  { provide: MenuDefinition, useFactory: () => MockService() },
      ],
    })
  );

  it('should be created', () => {
    const subject = TestBed.inject(AllJobsMenuService);
    expect(subject).toBeTruthy();
  });

  it('should return the menu definition', () => {
    const subject = TestBed.inject(AllJobsMenuService);

    const emissions = [];
    subject.allJobsManagement$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0][0].id).toBe('menuAllEstimates');
  });
});
