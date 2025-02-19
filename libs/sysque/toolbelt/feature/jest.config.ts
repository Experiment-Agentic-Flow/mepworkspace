import jestConfigBuilder from '../../../../jest.config-builder';

export default jestConfigBuilder('sysque/toolbelt/feature', {
    coverageThreshold: {
        global : {
            functions : 90,
            statements : 92,
            branches : 77,
            lines : 92,
        },
    },
});