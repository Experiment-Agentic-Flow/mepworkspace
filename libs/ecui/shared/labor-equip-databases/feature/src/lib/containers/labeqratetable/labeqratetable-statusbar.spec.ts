
import { LabEqRateTableDto } from "@hcworkspace/ecui/shared/labor-equip-databases/data-access";
import { ViewColumnInfo, ViewState } from "@hcworkspace/ecui/ui-common";
import { LabEqRateTableStatusBar } from "./labeqratetable-statusbar";
import { LabEqRateTable } from "./labeqratetable-viewrec-manager";

describe(LabEqRateTableStatusBar.name, () => {
  let labeqstatusbar = new LabEqRateTableStatusBar(new ViewState());

  beforeEach(() => {
  });

  it('should create', () => {
    expect(labeqstatusbar).toBeTruthy();
    expect(labeqstatusbar.statusbarEntries.length).toBe(3);
    expect(labeqstatusbar.statusbarEntriesWithoutItem.length).toBe(2);

    labeqstatusbar.labEqRateTable = new LabEqRateTable(new LabEqRateTableDto());
    labeqstatusbar.labEqRateTable.name = "test";

    let columnInfo = { fieldName: labeqstatusbar.prefixLabEqRateTable + "." + "name", } as ViewColumnInfo;
    
    let text = labeqstatusbar.statusbarEntryTextGetter(columnInfo);
    expect(text).toBe(labeqstatusbar.labEqRateTable.name);

    columnInfo = { fieldName: labeqstatusbar.prefixMember + "." + "junk", } as ViewColumnInfo;
    
    text = labeqstatusbar.statusbarEntryTextGetter(columnInfo);
    expect(text).toBe("");

  });
});
