import { DrawingsPage } from '../pages/drawings.page';
import { createNewEstimates, deleteAllEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { uploadMultipleFiles } from '../utils/upload-helper.util';
import { protractor } from 'protractor/built/ptor';
import { generateUniqueName } from '../../common/utils/name-helper.util';

describe('Search drawings tests', () => {
    const drawingsPage = new DrawingsPage();
    const estimateName = generateUniqueName('Search drawings tests');

    beforeAll(async (done) => {
        await loginIfUserIsNotAlreadyLoggedIn();
        await createNewEstimates(estimateName);
        await uploadMultipleFiles(5, 'E1.1 - Trimble WCO.pdf', 'E3.01 Level 1 Lighting Plan.pdf', 'E3.1 - Trimble WCO.pdf', 'E3.02 Level 2 Lighting Plan.pdf', 'E3.03 Level 3 Lighting Plan.pdf');
        done();
    })

    afterAll(() => {
        deleteAllEstimates();
    });

    it('Test 1 - ensure that real time filter is applied and correct number of drawings are displayed', async () => {
        await drawingsPage.enterTextInSearchBox('E3');
        const numberOfDrawingsDisplayed = await drawingsPage.getDisplayedDrawingsNumber();
        await expect(numberOfDrawingsDisplayed).toEqual(4);
    });

    it('Test 2 - ensure that real time filter is applied and displayed drawing names are correct', async () => {
        const drawings = await drawingsPage.getAllDrawingNames();
        await expect(drawings).toContain('E3.01 Level 1 Lighting Plan');
        await expect(drawings).toContain('E3.1 - Trimble WCO');
        await expect(drawings).toContain('E3.02 Level 2 Lighting Plan');
        await expect(drawings).toContain('E3.03 Level 3 Lighting Plan');
    });

    it('Test 3 - ensure that further real time filter is applied and correct number of drawings are displayed', async () => {
        await drawingsPage.enterTextInSearchBox('.0', true);
        const numberOfDrawingsDisplayed = await drawingsPage.getDisplayedDrawingsNumber();
        await expect(numberOfDrawingsDisplayed).toEqual(3);
    });

    it('Test 4 - ensure that further real time filter is applied and displayed drawing names are correct', async () => {
        const drawings = await drawingsPage.getAllDrawingNames();
        await expect(drawings).toContain('E3.01 Level 1 Lighting Plan');
        await expect(drawings).toContain('E3.02 Level 2 Lighting Plan');
        await expect(drawings).toContain('E3.03 Level 3 Lighting Plan');
    })

    it('Test 5 - ensure that clearing filter is applied automatically and displayed drawing number is correct', async () => {
        await drawingsPage.enterTextInSearchBox(protractor.Key.BACK_SPACE, false)
        const numberOfDrawingsDisplayed = await drawingsPage.getDisplayedDrawingsNumber();
        await expect(numberOfDrawingsDisplayed).toEqual(4);
    });

    it('Test 6 - ensure that clearing filter is applied automatically and displayed drawing names are correct', async () => {
        const drawings = await drawingsPage.getAllDrawingNames();
        await expect(drawings).toContain('E3.01 Level 1 Lighting Plan');
        await expect(drawings).toContain('E3.02 Level 2 Lighting Plan');
        await expect(drawings).toContain('E3.03 Level 3 Lighting Plan');
        await expect(drawings).toContain('E3.1 - Trimble WCO');
    });

    it('Test 7 - ensure that clearing filter is applied automatically and displayed drawing number is correct', async () => {
        await drawingsPage.clearSearchDrawingFilterInputBox();
        const numberOfDrawingsDisplayed = await drawingsPage.getDisplayedDrawingsNumber();
        await expect(numberOfDrawingsDisplayed).toEqual(5);
    });

    it('Test 8 - ensure that clear filter is applied automatically and displyed drawing names are correct', async () => {
        const drawings = await drawingsPage.getAllDrawingNames();
        await expect(drawings).toContain('E3.01 Level 1 Lighting Plan');
        await expect(drawings).toContain('E3.02 Level 2 Lighting Plan');
        await expect(drawings).toContain('E3.03 Level 3 Lighting Plan');
        await expect(drawings).toContain('E3.1 - Trimble WCO');
        await expect(drawings).toContain('E1.1 - Trimble WCO');
    });

    it('Test 9 - ensure that correct drawings are displayed in the list', async () => {
        await drawingsPage.clearSearchBox();
        await drawingsPage.enterTextInSearchBox('.1', true);
        const numberOfDrawingsDisplayed = await drawingsPage.getDisplayedDrawingsNumber();
        await expect(numberOfDrawingsDisplayed).toEqual(2);
    });

    it('Test 10 - ensure that correct drawings are displayed in the list', async () => {
        const drawings = await drawingsPage.getAllDrawingNames();
        await expect(drawings).toContain('E3.1 - Trimble WCO');
        await expect(drawings).toContain('E1.1 - Trimble WCO');
    });
})