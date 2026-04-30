import { LabEqRateTableDto, LabEqType } from "@hcworkspace/ecui/shared/labor-equip-databases/data-access";
import { ViewColumnInfo, ViewState } from "@hcworkspace/ecui/ui-common";
import { LabEqRateTableStatusBar } from "./labeqratetable-statusbar";
import { LabEqRateTable } from "./labeqratetable-viewrec-manager";

describe(LabEqRateTableStatusBar.name, () => {
  let labEqStatusbar = new LabEqRateTableStatusBar(new ViewState());

  beforeEach(() => {
  });

  describe('general', () => {
    it('should create', () => {
      expect(labEqStatusbar).toBeTruthy();
      expect(labEqStatusbar.statusbarEntries.length).toBe(2);
      expect(labEqStatusbar.statusbarEntriesWithoutItem.length).toBe(1);

      labEqStatusbar.labEqRateTable = new LabEqRateTable(new LabEqRateTableDto(), "", LabEqType.Labor);
      labEqStatusbar.labEqRateTable.name = "test";

      let columnInfo = { fieldName: labEqStatusbar.prefixLabEqRateTable + "." + "name", } as ViewColumnInfo;

      let text = labEqStatusbar.statusbarEntryTextGetter(columnInfo);
      expect(text).toBe(labEqStatusbar.labEqRateTable.name);

      columnInfo = { fieldName: labEqStatusbar.prefixMember + "." + "junk", } as ViewColumnInfo;

      text = labEqStatusbar.statusbarEntryTextGetter(columnInfo);
      expect(text).toBe("");

    });
  });
});
