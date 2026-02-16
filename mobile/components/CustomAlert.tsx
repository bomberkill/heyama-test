import React from 'react';
import { View, Text, TouchableOpacity, Modal, StyleSheet, Dimensions } from 'react-native';
import { theme } from '../lib/theme';

export type AlertType = 'success' | 'error' | 'warning' | 'info';

interface CustomAlertProps {
    visible: boolean;
    title: string;
    message: string;
    type?: AlertType;
    icon?: string;
    buttons?: {
        text: string;
        style?: 'default' | 'cancel' | 'destructive';
        onPress?: () => void;
    }[];
    onDismiss?: () => void;
}

export function CustomAlert({
    visible,
    title,
    message,
    type = 'info',
    icon, // Optional custom icon, or auto-selected based on type
    buttons = [{ text: 'OK', style: 'default' }],
    onDismiss,
}: CustomAlertProps) {
    if (!visible) return null;

    const getIcon = () => {
        if (icon) return icon;
        switch (type) {
            case 'success': return '✅';
            case 'error': return '❌';
            case 'warning': return '⚠️';
            default: return 'ℹ️';
        }
    };

    const handleButtonPress = (callback?: () => void) => {
        if (callback) callback();
        if (onDismiss) onDismiss();
    };

    return (
        <Modal transparent animationType="fade" visible={visible} onRequestClose={onDismiss}>
            <View style={styles.overlay}>
                <View style={styles.alertBox}>
                    <View style={styles.iconContainer}>
                        <Text style={styles.icon}>{getIcon()}</Text>
                    </View>

                    <Text style={styles.title}>{title}</Text>
                    <Text style={styles.message}>{message}</Text>

                    <View style={styles.buttonContainer}>
                        {buttons.map((btn, index) => (
                            <TouchableOpacity
                                key={index}
                                activeOpacity={0.7}
                                style={[
                                    styles.button,
                                    btn.style === 'cancel' && styles.buttonCancel,
                                    btn.style === 'destructive' && styles.buttonDestructive,
                                    btn.style === 'default' && styles.buttonDefault,
                                    // Add spacing if multiple buttons
                                    index > 0 && { marginLeft: 12 },
                                    // Make buttons flex full width if stacked, or flex-1 if row
                                    buttons.length > 2 ? { width: '100%', marginBottom: 8 } : { flex: 1 }
                                ]}
                                onPress={() => handleButtonPress(btn.onPress)}
                            >
                                <Text style={[
                                    styles.buttonText,
                                    btn.style === 'cancel' && styles.textCancel,
                                    btn.style === 'destructive' && styles.textDestructive,
                                    btn.style === 'default' && styles.textDefault,
                                ]}>
                                    {btn.text}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
    },
    alertBox: {
        backgroundColor: '#fff',
        borderRadius: 24,
        padding: 24,
        width: '100%',
        maxWidth: 340,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.25,
        shadowRadius: 20,
        elevation: 10,
    },
    iconContainer: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: '#f8fafc',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
    },
    icon: {
        fontSize: 32,
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#0f172a',
        marginBottom: 8,
        textAlign: 'center',
    },
    message: {
        fontSize: 16,
        color: '#64748b',
        textAlign: 'center',
        marginBottom: 24,
        lineHeight: 24,
    },
    buttonContainer: {
        width: '100%',
        flexDirection: 'row',
        justifyContent: 'center',
    },
    button: {
        paddingVertical: 12,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    buttonDefault: {
        backgroundColor: theme.colors.primary,
    },
    buttonDestructive: {
        backgroundColor: '#fee2e2',
    },
    buttonCancel: {
        backgroundColor: '#f1f5f9',
    },

    textDefault: {
        color: '#fff',
        fontWeight: '600',
        fontSize: 16,
    },
    textDestructive: {
        color: '#ef4444',
        fontWeight: '600',
        fontSize: 16,
    },
    textCancel: {
        color: '#475569',
        fontWeight: '600',
        fontSize: 16,
    },
    buttonText: {
        color: '#fff',
        fontWeight: '600',
        fontSize: 16,
    },
});
