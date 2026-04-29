import { ProjectArchitectDto } from '@hcworkspace/ecui/shared/projects/data-access';
import { NameSearchProvider } from '@hcworkspace/ecui/ui-common';
import { WizardHelper } from './WizardHelper';

describe(WizardHelper.name, () => {
  describe('prepareAddUpdate', () => {
    it('prepareAddUpdate', () => {
      const searchProvider = new NameSearchProvider<ProjectArchitectDto>();

      const arch = new ProjectArchitectDto();
      arch.name = 'arch1';
      const self = { architect: arch };

      let create = WizardHelper.prepareAddUpdate(self, 'arch2', 'architect', searchProvider);
      expect(create).toBe(WizardHelper.Create);

      searchProvider.setItems([arch]);
      create = WizardHelper.prepareAddUpdate(self, 'arch2', 'architect', searchProvider);
      expect(create).toBe(WizardHelper.Update);
      expect(self.architect.name).toBe('arch2');
    });
  });
});
