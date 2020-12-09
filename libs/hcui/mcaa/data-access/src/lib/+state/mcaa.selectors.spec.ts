import { McaaAuthDetails } from '../models/mcaa-auth-details.model';
import { initialState } from './mcaa.reducer';
import { mcaaQuery } from './mcaa.selectors';

describe('Mcaa Selectors', () => {
    describe('getMcaaAuthDetails', () => {
        it('should return the mcaa auth details', () => {
            const mcaaAuthDetails = <McaaAuthDetails>{
                mcaaLinkDate: new Date(),
                mcaaToken: 'mcaaToken',
                mcaaTokenExpired: false
            }
            const storeState = {
                mcaa: {
                    mcaaAuthDetails: mcaaAuthDetails
                }
            };
            const result = mcaaQuery.getMcaaAuthDetails(storeState);
            expect(result).toEqual(mcaaAuthDetails);
        });

        it('should return initial mcaa auth details when existing mcaa details not available', () => {
            const storeState = {
                mcaa: {
                    mcaaAuthDetails: undefined
                }
            };
            const result = mcaaQuery.getMcaaAuthDetails(storeState);
            expect(result).toEqual(initialState.mcaaAuthDetails);
        });
    });
});
