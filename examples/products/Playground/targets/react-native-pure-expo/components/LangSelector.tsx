import type { ReactElement } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';

import type { I18nLanguageCode } from '../../../../../../dist/esm/index.js';
import { useDIContext } from '../../../../../../dist/esm/index.react.js';
import { COLORS } from '../style.js';
import { useGlobalContext } from './GlobalContext.js';

export default function LangSelector(): ReactElement {
    const { i18nManager } = useDIContext();
    const { changeLang, lang } = useGlobalContext();

    const onPress = async (l: I18nLanguageCode) => {
        await changeLang(l);
    };

    return (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>
            {i18nManager.availableLangs().map((l) => {
                const selected = l === lang;
                return (
                    <TouchableOpacity
                        key={l}
                        onPress={() => onPress(l)}
                        style={{
                            backgroundColor: selected ? COLORS.pop : COLORS.ink,
                            borderColor: COLORS.ink,
                            borderWidth: 1,
                            paddingHorizontal: 10,
                            paddingVertical: 4,
                        }}
                    >
                        <Text
                            style={{
                                color: selected ? COLORS.ink : COLORS.paper,
                                fontSize: 13,
                            }}
                        >
                            {l.toUpperCase()}
                        </Text>
                    </TouchableOpacity>
                );
            })}
        </View>
    );
}
