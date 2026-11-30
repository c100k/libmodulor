import type { PropsWithChildren, ReactElement, ReactNode } from 'react';
import { Text, View } from 'react-native';

import { COLORS } from '../style.js';

interface Props {
    actions?: ReactNode;
    level: 1 | 2;
    title: string;
}

export default function Block({
    actions,
    children,
    level,
    title,
}: PropsWithChildren<Props>): ReactElement {
    const main = level === 1;
    const borderColor = main ? COLORS.ink : COLORS.rule;

    return (
        <View
            style={{
                backgroundColor: COLORS.paper,
                borderColor,
                borderWidth: 1,
            }}
        >
            <View
                style={{
                    alignItems: 'center',
                    backgroundColor: main ? COLORS.paper2 : undefined,
                    borderBottomColor: borderColor,
                    borderBottomWidth: 1,
                    flexDirection: 'row',
                    flexWrap: 'wrap',
                    gap: 16,
                    justifyContent: 'space-between',
                    paddingHorizontal: 16,
                    paddingVertical: 10,
                }}
            >
                <Text
                    style={{
                        color: COLORS.ink,
                        fontSize: main ? 21 : 16,
                        fontWeight: '500',
                    }}
                >
                    {title}
                </Text>
                {actions}
            </View>
            <View style={{ gap: 16, padding: 16 }}>{children}</View>
        </View>
    );
}
