/**
 * Mobile App Theme Configuration
 * 
 * Edit this file to change the app's color scheme and branding.
 */

export const theme = {
    colors: {
        // Brand Colors: Deep Violet/Purple
        primary: '#8b5cf6', // Violet-500
        primaryForeground: '#ffffff',
        primaryLight: '#a78bfa', // Violet-400
        primaryDark: '#7c3aed', // Violet-600

        // Backgrounds (Light Mode)
        background: '#f5f3ff', // Very light violet tint
        card: '#ffffff',

        // Text
        text: '#2e1065', // Very dark violet 
        textMuted: '#6d28d9', // Dark violet
        textPlaceholder: '#a78bfa',

        // Status / Functional
        success: '#10b981', // Emerald-500
        warning: '#f59e0b', // Amber-500
        error: '#ef4444', // Red-500
        border: '#ddd6fe', // Violet-200

        // Gradient Colors for animations/overlays
        gradientStart: '#8b5cf6',
        gradientEnd: '#ec4899', // Pink-500 for that gradient look

        // Media Types (Fixed standard)
        media: {
            image: '#3b82f6',
            video: '#a855f7',
            audio: '#22c55e',
            document: '#f97316',
        }
    },
    spacing: {
        xs: 4,
        sm: 8,
        md: 16,
        lg: 24,
        xl: 32,
    },
    borderRadius: {
        sm: 4,
        md: 8,
        lg: 12,
        full: 9999,
    }
};
