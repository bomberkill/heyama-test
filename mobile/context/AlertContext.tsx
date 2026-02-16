import React, { createContext, useContext, useState, ReactNode } from 'react';
import { CustomAlert, AlertType } from '../components/CustomAlert';

interface AlertButton {
    text: string;
    style?: 'default' | 'cancel' | 'destructive';
    onPress?: () => void;
}

interface AlertOptions {
    title: string;
    message: string;
    type?: AlertType;
    buttons?: AlertButton[];
}

interface AlertContextType {
    showAlert: (options: AlertOptions) => void;
    hideAlert: () => void;
}

const AlertContext = createContext<AlertContextType | undefined>(undefined);

export function AlertProvider({ children }: { children: ReactNode }) {
    const [visible, setVisible] = useState(false);
    const [config, setConfig] = useState<AlertOptions>({
        title: '',
        message: '',
        type: 'info',
        buttons: [{ text: 'OK', style: 'default' }]
    });

    const showAlert = (options: AlertOptions) => {
        setConfig({
            ...options,
            type: options.type || 'info', // Default type
            buttons: options.buttons || [{ text: 'OK', style: 'default', onPress: hideAlert }]
        });
        setVisible(true);
    };

    const hideAlert = () => {
        setVisible(false);
    };

    return (
        <AlertContext.Provider value={{ showAlert, hideAlert }}>
            {children}
            <CustomAlert
                visible={visible}
                title={config.title}
                message={config.message}
                type={config.type}
                buttons={config.buttons?.map(btn => ({
                    ...btn,
                    onPress: () => {
                        if (btn.onPress) btn.onPress();
                        hideAlert();
                    }
                }))}
                onDismiss={hideAlert}
            />
        </AlertContext.Provider>
    );
}

export function useAlert() {
    const context = useContext(AlertContext);
    if (!context) {
        throw new Error('useAlert must be used within an AlertProvider');
    }
    return context;
}
