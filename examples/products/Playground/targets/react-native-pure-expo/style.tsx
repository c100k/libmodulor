import { StyleSheet } from 'react-native';

import type { StyleContextT } from '../../../../../dist/esm/index.react.js';
import UCFormFieldControl from './components/UCFormFieldControl.js';

export const COLORS = {
    accent: '#2d5bff',
    danger: '#b3261e',
    ink: '#111111',
    ink3: '#595959',
    ink4: '#737373',
    paper: '#ffffff',
    paper2: '#f2f2f2',
    pop: '#c6f432',
    rule: '#e0e0e0',
} as const;

const BTN_STYLE = {
    backgroundColor: COLORS.ink,
    borderColor: COLORS.ink,
    borderWidth: 1,
    color: COLORS.paper,
    paddingHorizontal: 10,
    paddingVertical: 4,
    textAlign: 'center',
} as const;
const INPUT_STYLE = {
    backgroundColor: COLORS.paper,
    borderColor: COLORS.ink,
    borderWidth: 1,
    color: COLORS.ink,
    paddingHorizontal: 10,
    paddingVertical: 4,
} as const;

const styles = StyleSheet.create({
    autoExecLoader: {},
    entrypointTouchable: {
        color: COLORS.accent,
        textAlign: 'center',
        textDecorationLine: 'underline',
    },
    execTouchable: {
        ...BTN_STYLE,
    },
    form: {
        alignItems: 'flex-start',
        gap: 10,
    },
    formField: {
        gap: 4,
    },
    formFieldControl: {
        ...INPUT_STYLE,
        width: 280,
    },
    formFieldControlRange: {
        width: 200,
    },
    formFieldControlRangeContainer: {
        alignItems: 'center',
        flexDirection: 'row',
        gap: 4,
    },
    formFieldDesc: {
        color: COLORS.ink4,
    },
    formFieldErr: {
        color: COLORS.danger,
    },
    formFieldHelp: {
        color: COLORS.ink4,
        fontSize: 10,
    },
    formFieldLabel: {
        fontWeight: 'bold',
        minWidth: 90,
    },
    formSubmitControl: {
        ...BTN_STYLE,
    },
});

export const style: StyleContextT = {
    autoExecLoader: {
        style: styles.autoExecLoader,
    },
    colors: {
        onPrimary: COLORS.paper,
        primary: COLORS.accent,
    },
    entrypointTouchable: {
        style: styles.entrypointTouchable,
    },
    execTouchable: {
        style: styles.execTouchable,
    },
    form: {
        style: styles.form,
    },
    formField: {
        style: styles.formField,
    },
    formFieldControl: {
        default: {
            style: styles.formFieldControl,
        },
        range: {
            style: styles.formFieldControlRange,
        },
        rangeContainer: {
            style: styles.formFieldControlRangeContainer,
        },
    },
    formFieldDesc: {
        style: styles.formFieldDesc,
    },
    formFieldErr: {
        style: styles.formFieldErr,
    },
    formFieldHelp: {
        style: styles.formFieldHelp,
    },
    formFieldLabel: {
        style: styles.formFieldLabel,
    },
    formSubmitControl: {
        style: styles.formSubmitControl,
    },
    renderFormFieldControl: UCFormFieldControl,
};
