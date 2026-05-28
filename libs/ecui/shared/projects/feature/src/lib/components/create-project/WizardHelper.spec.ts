import { ProjectArchitectDto } from '@hcworkspace/ecui/shared/projects/data-access';
import { NameSearchProvider } from '@hcworkspace/ecui/ui-common';
import { WizardHelper } from './WizardHelper';

describe(WizardHelper.name, () => {
  describe('prepareAddUpdate', () => {
    it('should return Create when search provider has no items', () => {
      const searchProvider = new NameSearchProvider<ProjectArchitectDto>();
      const arch = new ProjectArchitectDto();
      arch.name = 'arch1';
      const self = { architect: arch };

      const result = WizardHelper.prepareAddUpdate(self, 'arch2', 'architect', searchProvider);

      expect(result).toBe(WizardHelper.Create);
      expect(self.architect.name).toBe('arch1');
    });

    it('should return Update and update name when suggestions exist and name differs', () => {
      const searchProvider = new NameSearchProvider<ProjectArchitectDto>();
      const arch = new ProjectArchitectDto();
      arch.name = 'arch1';
      const self = { architect: arch };
      searchProvider.setItems([arch]);

      const result = WizardHelper.prepareAddUpdate(self, 'arch2', 'architect', searchProvider);

      expect(result).toBe(WizardHelper.Update);
      expect(self.architect.name).toBe('arch2');
    });

    it('should return None when suggestions exist and name already matches current', () => {
      const searchProvider = new NameSearchProvider<ProjectArchitectDto>();
      const arch = new ProjectArchitectDto();
      arch.name = 'arch1';
      const self = { architect: arch };
      searchProvider.setItems([arch]);

      const result = WizardHelper.prepareAddUpdate(self, 'arch1', 'architect', searchProvider);

      expect(result).toBe(WizardHelper.None);
      expect(self.architect.name).toBe('arch1');
    });
  });
});
