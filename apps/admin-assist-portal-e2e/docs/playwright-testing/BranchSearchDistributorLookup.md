# Branch Search Distributor Lookup

1. Navigate from the home page to the Branch Search page using the left hand side panel navigation button.

2. Perform a `.waitFor()` to verify the Branch Search title is visible and that the user correctly navigated to the page.

3. In the Distributor search box (has the description "Search by distributor name or ID") look up the following distributor: `Spectrum Brands Canada Inc`.

4. Click the blue Search button to the right of Reset.

5. Perform assertions:
   - `expect(...)` the text `Showing 1-1/1` is visible.
   - `expect(...)` the grid/table contains the name `Spectrum Brands Canada Inc` and that the result count is 1.
   - `expect(...)` the Branch ID column returns the ID `41840` and that the count is 1.
