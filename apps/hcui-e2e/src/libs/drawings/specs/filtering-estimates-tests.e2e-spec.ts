import { createNewEstimate, deleteEstimates } from '../../estimates/utils/create-view-delete-estimates-helper.util';
import { loginIfUserIsNotAlreadyLoggedIn } from '../../authenticate/utils/login-helper.util';
import { EstimatesPage } from '../../estimates/pages/estimates.page';
import { DrawingsPage } from '../pages/drawings.page';

const dateFormat = require('dateformat');

describe('Filtering estimates tests', ()=>{
    const estimatesPage = new EstimatesPage();
    const drawingsPage = new DrawingsPage();
    const estimateName1 = 'TEST1'
    const estimateName2 = 'TEST2'
    const estimateName3 = 'FilteringEstimates1'+ '-' + dateFormat(Date(), "ddmmyyyy").toString();
    const estimateName4 = 'FilteringEstimates12'+ '-' + dateFormat(Date(), "ddmmyyyy").toString();
    const estimateName5 = 'FilteringEstimates123'+ '-' + dateFormat(Date(), "ddmmyyyy").toString();

    beforeAll(()=>{              
        loginIfUserIsNotAlreadyLoggedIn();
        createNewEstimate(estimateName1);
        drawingsPage.clickBackToEstimatesButton();
        createNewEstimate(estimateName2);
        drawingsPage.clickBackToEstimatesButton();
        createNewEstimate(estimateName3);
        drawingsPage.clickBackToEstimatesButton();
        createNewEstimate(estimateName4);
        drawingsPage.clickBackToEstimatesButton();
        createNewEstimate(estimateName5);
        drawingsPage.clickBackToEstimatesButton();
    })

    afterAll(() => {
        deleteEstimates(estimateName1);
        deleteEstimates(estimateName2);
        deleteEstimates(estimateName3);
        deleteEstimates(estimateName4);
        deleteEstimates(estimateName5);
    });

    it('ensure that real time filter is applied and correct number of estimates are displayed', ()=> {
        estimatesPage.inputTextInEstimateSearchBox('FilteringEstimates1','NoEnterKey');
        expect(estimatesPage.getNumberOfDisplayedEstimates()).toEqual(3);
    });

    it('ensure that real time filter is applied and filtered estimate names are correct', ()=> {
        expect(estimatesPage.getDisplayedEstimateNames()).toEqual([estimateName5,estimateName4,estimateName3]); 
    });

    it('ensure that further real time filter is applied and filtered estimate names are correct', ()=> {
        estimatesPage.inputTextInEstimateSearchBox('2','NoEnterKey');
        expect(estimatesPage.getNumberOfDisplayedEstimates()).toEqual(2);
    });

    it('ensure that further real time filter is applied and filtered estimate names are correct', ()=> {
        expect(estimatesPage.getDisplayedEstimateNames()).toEqual([estimateName5,estimateName4]); 
    });

    it('ensure that clearing the filter is also applied automatically', ()=>{
        estimatesPage.sendBackspaceInEstimateNameSearchBox();
        expect(estimatesPage.getNumberOfDisplayedEstimates()).toEqual(5);
        expect(estimatesPage.getDisplayedEstimateNames()).toEqual([estimateName5,estimateName4,estimateName3,estimateName2,estimateName1]); 
    });

    it('esnures that estimates can be filtered using sub-string', ()=>{
        estimatesPage.inputTextInEstimateSearchBox('1','NoEnterKey');
        expect(estimatesPage.getNumberOfDisplayedEstimates()).toEqual(4);
    })
})