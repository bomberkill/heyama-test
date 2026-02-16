import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    ScrollView,
    ActivityIndicator,
    StyleSheet,
    Platform,
    KeyboardAvoidingView,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { createObject, MediaType } from '../lib/api';
import { theme } from '../lib/theme';
import { LinearGradient } from 'expo-linear-gradient';
import { useAlert } from '../context/AlertContext';
import { MediaPreview } from '../components/MediaPreview';

export default function CreateScreen({ navigation }: any) {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');

    // Split logic: detailed MediaType for UI, MIME for API
    const [mediaUri, setMediaUri] = useState<string | null>(null);
    const [mediaType, setMediaType] = useState<MediaType | null>(null);
    const [mimeType, setMimeType] = useState<string | null>(null);
    const [mediaName, setMediaName] = useState<string | null>(null);

    const [loading, setLoading] = useState(false);
    const { showAlert } = useAlert();

    const pickImage = async () => {
        const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (permissionResult.granted === false) {
            showAlert({
                title: 'Permission Required',
                message: 'Permission to access media library is required!',
                type: 'warning'
            });
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images', 'videos'],
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.8,
        });

        if (!result.canceled) {
            const asset = result.assets[0];
            const isVideo = asset.type === 'video';

            setMediaUri(asset.uri);
            setMediaType(isVideo ? MediaType.VIDEO : MediaType.IMAGE);
            setMimeType(asset.mimeType ?? (isVideo ? 'video/mp4' : 'image/jpeg'));
            setMediaName(asset.fileName || asset.uri.split('/').pop() || 'media');
        }
    };

    const pickDocument = async () => {
        try {
            const result = await DocumentPicker.getDocumentAsync({
                type: ['audio/*', 'application/*', 'text/*'],
            });

            if (!result.canceled) {
                const file = result.assets[0];
                let type = MediaType.DOCUMENT;

                if (file.mimeType?.startsWith('audio/')) {
                    type = MediaType.AUDIO;
                }

                setMediaUri(file.uri);
                setMediaType(type);
                setMimeType(file.mimeType || 'application/octet-stream');
                setMediaName(file.name);
            }
        } catch (err) {
            console.log('Document picker cancelled or failed', err);
        }
    };

    const handleRemoveMedia = () => {
        setMediaUri(null);
        setMediaType(null);
        setMimeType(null);
        setMediaName(null);
    };

    const handleSubmit = async () => {
        if (!title || !description || !mediaUri) {
            showAlert({
                title: 'Missing Details',
                message: 'Please provide a title, description, and media file.',
                type: 'warning'
            });
            return;
        }

        setLoading(true);

        try {
            await createObject({
                title,
                description,
                uri: mediaUri,
                type: mimeType || 'application/octet-stream',
                name: mediaName || 'file'
            });

            showAlert({
                title: 'Success',
                message: 'Object created successfully!',
                type: 'success',
                buttons: [{ text: 'OK', style: 'default', onPress: () => navigation.goBack() }]
            });
        } catch (err) {
            showAlert({
                title: 'Error',
                message: 'Failed to create object',
                type: 'error'
            });
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.container}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
        >
            <ScrollView style={styles.container} contentContainerStyle={styles.content}>

                {/* Header Section */}
                <View style={styles.header}>
                    <Text style={styles.headerTitle}>Create Object</Text>
                    <Text style={styles.headerSubtitle}>Share your media with the world</Text>
                </View>

                {/* Media Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionLabel}>Media Content</Text>

                    {mediaUri ? (
                        <View style={styles.previewCard}>
                            <View style={{ width: '100%', height: '100%' }}>
                                <MediaPreview
                                    mediaUrl={mediaUri}
                                    mediaType={mediaType as MediaType}
                                    style={{ width: '100%', height: '100%' }}
                                />
                            </View>

                            {/* Overlay Actions */}
                            <View style={styles.previewOverlay}>
                                <TouchableOpacity style={styles.removeButton} onPress={handleRemoveMedia}>
                                    <Text style={styles.removeButtonText}>✕</Text>
                                </TouchableOpacity>
                            </View>

                            {/* Footer with Filename */}
                            <View style={styles.previewFooter}>
                                <Text style={styles.previewFilename} numberOfLines={1}>{mediaName}</Text>
                            </View>
                        </View>
                    ) : (
                        <View style={styles.placeholderCard}>
                            <View style={styles.placeholderContent}>
                                <Text style={styles.placeholderIcon}>☁️</Text>
                                <Text style={styles.placeholderText}>No media selected</Text>
                            </View>
                        </View>
                    )}

                    {/* Media Actions */}
                    <View style={styles.mediaActions}>
                        <TouchableOpacity style={styles.actionButton} onPress={pickImage}>
                            <Text style={styles.actionButtonText}>Select Image/Video</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.actionButton, styles.actionButtonSecondary]} onPress={pickDocument}>
                            <Text style={[styles.actionButtonText, { color: '#475569' }]}>Select File</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Form Section */}
                <View style={styles.formSection}>
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Title</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Object Title"
                            value={title}
                            onChangeText={setTitle}
                            placeholderTextColor="#94a3b8"
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Description</Text>
                        <TextInput
                            style={[styles.input, styles.textArea]}
                            placeholder="Object Description"
                            value={description}
                            onChangeText={setDescription}
                            multiline
                            numberOfLines={4}
                            textAlignVertical="top"
                            placeholderTextColor="#94a3b8"
                        />
                    </View>
                </View>

                {/* Submit Button */}
                <View style={styles.footer}>
                    <TouchableOpacity
                        style={[styles.submitButton, (!title || !description || !mediaUri || loading) && styles.submitButtonDisabled]}
                        onPress={handleSubmit}
                        disabled={loading || !title || !description || !mediaUri}
                    >
                        <LinearGradient
                            colors={[theme.colors.gradientStart, theme.colors.gradientEnd]}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                            style={styles.gradientButton}
                        >
                            {loading ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <Text style={styles.submitButtonText}>Create Object</Text>
                            )}
                        </LinearGradient>
                    </TouchableOpacity>
                </View>

            </ScrollView >
        </KeyboardAvoidingView >
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8fafc',
    },
    content: {
        padding: 20,
        paddingBottom: 120,
    },
    header: {
        marginBottom: 24,
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: '800',
        color: '#0f172a',
        marginBottom: 4,
    },
    headerSubtitle: {
        fontSize: 16,
        color: '#64748b',
    },
    section: {
        marginBottom: 32,
    },
    sectionLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: '#334155',
        marginBottom: 12,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    previewCard: {
        borderRadius: 20,
        overflow: 'hidden',
        backgroundColor: '#fff',
        shadowColor: '#64748b',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 4,
        height: 240,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#f1f5f9',
    },
    placeholderCard: {
        borderRadius: 20,
        borderWidth: 2,
        borderColor: '#e2e8f0',
        borderStyle: 'dashed',
        backgroundColor: '#fff',
        height: 160,
        marginBottom: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    placeholderContent: {
        alignItems: 'center',
    },
    placeholderIcon: {
        fontSize: 32,
        marginBottom: 8,
    },
    placeholderText: {
        color: '#94a3b8',
        fontSize: 14,
        fontWeight: '500',
    },
    previewOverlay: {
        position: 'absolute',
        top: 12,
        right: 12,
        zIndex: 20,
    },
    removeButton: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: 'rgba(0,0,0,0.5)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    removeButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    previewFooter: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: 'rgba(255,255,255,0.95)',
        padding: 12,
        borderTopWidth: 1,
        borderTopColor: '#f1f5f9',
    },
    previewFilename: {
        fontSize: 12,
        color: '#475569',
        fontWeight: '500',
    },
    mediaActions: {
        flexDirection: 'row',
        gap: 12,
    },
    actionButton: {
        flex: 1,
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#e2e8f0',
        paddingVertical: 12,
        borderRadius: 12,
        alignItems: 'center',
    },
    actionButtonSecondary: {
        backgroundColor: '#f8fafc',
    },
    actionButtonText: {
        color: '#0f172a',
        fontWeight: '600',
        fontSize: 13,
    },
    formSection: {
        gap: 20,
        marginBottom: 32,
    },
    inputGroup: {
        gap: 8,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: '#334155',
        marginLeft: 4,
    },
    input: {
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#e2e8f0',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 14,
        fontSize: 16,
        color: '#0f172a',
    },
    textArea: {
        minHeight: 120,
        paddingTop: 14,
    },
    footer: {
        marginTop: 'auto',
    },
    submitButton: {
        borderRadius: 16,
        overflow: 'hidden',
        height: 56,
    },
    submitButtonDisabled: {
        opacity: 0.5,
    },
    gradientButton: {
        width: '100%',
        height: '100%',
        alignItems: 'center',
        justifyContent: 'center',
    },
    submitButtonText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 18,
    }
});
