import type { StyleContextT } from '../../../../../dist/esm/index.react.js';
import UCFormFieldControl from './components/UCFormFieldControl.js';

const PRIMARY = '#2d5bff';
const DANGER = '#b3261e';
const ON_PRIMARY = '#ffffff';
const GREY = '#737373';

export const style: StyleContextT = {
    autoExecLoader: {},
    colors: {
        onPrimary: ON_PRIMARY,
        primary: PRIMARY,
    },
    entrypointTouchable: {
        style: {
            color: PRIMARY,
        },
    },
    execTouchable: {
        style: {},
    },
    form: {
        style: {
            alignItems: 'flex-start',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
        },
    },
    formField: {
        style: {
            alignItems: 'flex-start',
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
        },
    },
    formFieldControl: {
        default: {
            style: {
                width: 280,
            },
        },
        range: {
            style: {
                alignItems: 'center',
                display: 'flex',
                flexDirection: 'row',
                gap: 8,
            },
        },
    },
    formFieldDesc: {
        style: {
            color: GREY,
        },
    },
    formFieldErr: {
        style: {
            color: DANGER,
        },
    },
    formFieldHelp: {
        style: {
            color: GREY,
            fontSize: '0.8em',
        },
    },
    formFieldLabel: {
        style: {
            fontWeight: 'bold',
            minWidth: 90,
        },
    },
    formSubmitControl: {
        style: {},
    },
    renderFormFieldControl: UCFormFieldControl,
};
