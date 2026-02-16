import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    Image,
    ScrollView,
    ActivityIndicator,
    StyleSheet,
    Platform,
    KeyboardAvoidingView,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { getObject, updateObject, type ObjectDto, MediaType } from '../lib/api';
import { theme } from '../lib/theme';
import { LinearGradient } from 'expo-linear-gradient';
import { useAlert } from '../context/AlertContext';
import { MediaPreview } from '../components/MediaPreview';

export default function EditScreen({ route, navigation }: any) {
    const { id } = route.params;
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [mediaUri, setMediaUri] = useState<string | null>(null);
    const [mediaType, setMediaType] = useState<string | null>(null);
    const [mediaName, setMediaName] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    // Track if media is modified. If null, we keep existing. If set, we replace.
    const [isMediaModified, setIsMediaModified] = useState(false);
    const [originalMedia, setOriginalMedia] = useState<{ url: string, type: string } | null>(null);

    const { showAlert } = useAlert();

    useEffect(() => {
        async function fetchObject() {
            try {
                const data = await getObject(id);
                setTitle(data.title);
                setDescription(data.description);
                setOriginalMedia({ url: data.mediaUrl, type: data.mediaType });

                // Initialize current state with original data for display
                setMediaUri(data.mediaUrl);
                setMediaType(data.mediaType);
                setMediaName('Current Media');
            } catch (err) {
                showAlert({
                    title: 'Error',
                    message: 'Failed to load object details',
                    type: 'error',
                    buttons: [{ text: 'Go Back', onPress: () => navigation.goBack() }]
                });
                console.error(err);
            } finally {
                setLoading(false);
            }
        }

        fetchObject();
    }, [id]);

    const pickImage = async () => {
        const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (permissionResult.granted === false) {
            showAlert({ type: 'warning', title: 'Permission Required', message: 'Permission to access media library is required!' });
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
            setMediaUri(asset.uri);
            setMediaType(asset.type === 'video' ? MediaType.VIDEO : MediaType.IMAGE);
            setMediaName(asset.uri.split('/').pop() || 'media');
            setIsMediaModified(true);
        }
    };

    const pickDocument = async () => {
        try {
            const result = await DocumentPicker.getDocumentAsync({
                type: ['audio/*', 'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
            });

            if (!result.canceled) {
                const file = result.assets[0];
                setMediaUri(file.uri);
                setMediaType(file.mimeType || MediaType.DOCUMENT);
                setMediaName(file.name);
                setIsMediaModified(true);
            }
        } catch (err) {
            console.log('Document picker cancelled', err);
        }
    };

    const handleRevertMedia = () => {
        if (originalMedia) {
            setMediaUri(originalMedia.url);
            setMediaType(originalMedia.type);
            setMediaName('Current Media');
            setIsMediaModified(false);
        }
    };

    const handleSubmit = async () => {
        if (!title || !description) {
            showAlert({ type: 'warning', title: 'Missing Details', message: 'Title and description are required.' });
            return;
        }

        setSubmitting(true);

        try {
            const updateData: any = { title, description };

            if (isMediaModified && mediaUri && mediaType && mediaName) {
                updateData.uri = mediaUri;
                updateData.type = mediaType;
                updateData.name = mediaName;
            }

            await updateObject(id, updateData);

            showAlert({
                type: 'success',
                title: 'Success',
                message: 'Object updated successfully!',
                buttons: [{ text: 'OK', onPress: () => navigation.goBack() }]
            });
        } catch (err) {
            showAlert({ type: 'error', title: 'Error', message: 'Failed to update object' });
            console.error(err);
        } finally {
            setSubmitting(false);
        }
    };

    const getMediaBadge = () => {
        if (!mediaType) return null;
        if (mediaType.startsWith('image/') || mediaType === MediaType.IMAGE) return { color: '#3b82f6', icon: '🖼️', label: 'Image' };
        if (mediaType.startsWith('video/') || mediaType === MediaType.VIDEO) return { color: '#a855f7', icon: '🎬', label: 'Video' };
        if (mediaType.startsWith('audio/') || mediaType === MediaType.AUDIO) return { color: '#22c55e', icon: '🎵', label: 'Audio' };
        return { color: '#f97316', icon: '📄', label: 'Document' };
    };

    const badge = getMediaBadge();

    if (loading) {
        return (
            <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
                <Text style={styles.loadingText}>Loading object...</Text>
            </View>
        );
    }

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.container}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
        >
            <ScrollView style={styles.container} contentContainerStyle={styles.content}>

                {/* Header Section */}
                <View style={styles.header}>
                    <Text style={styles.headerTitle}>Edit Object</Text>
                    <Text style={styles.headerSubtitle}>Update details or replace media</Text>
                </View>

                {/* Media Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionLabel}>Media Content</Text>
                    {/* If we have media (either original or new), show preview card */}
                    {mediaUri ? (
                        <View style={styles.previewCard}>
                            <View style={{ width: '100%', height: '100%' }}>
                                <MediaPreview
                                    mediaUrl={mediaUri}
                                    mediaType={mediaType as MediaType}
                                    style={{ width: '100%', height: '100%' }}
                                />
                            </View>

                            {/* Overlay Actions - Added for consistency with CreateScreen */}
                            {(isMediaModified) && (
                                <View style={styles.previewOverlay}>
                                    <TouchableOpacity style={styles.removeButton} onPress={handleRevertMedia}>
                                        <Text style={styles.removeButtonText}>✕</Text>
                                    </TouchableOpacity>
                                </View>
                            )}

                            {/* Modified Indicator */}
                            {isMediaModified && (
                                <View style={styles.modifiedBadge}>
                                    <Text style={styles.modifiedText}>NEW</Text>
                                </View>
                            )}

                            {/* Footer with Filename */}
                            <View style={styles.previewFooter}>
                                <Text style={styles.previewFilename} numberOfLines={1}>{mediaName}</Text>
                            </View>
                        </View>
                    ) : null}

                    {/* Media Actions */}
                    <View style={styles.mediaActions}>
                        <TouchableOpacity style={styles.actionButton} onPress={pickImage}>
                            <Text style={styles.actionButtonText}>Replace with Image/Video</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.actionButton, styles.actionButtonSecondary]} onPress={pickDocument}>
                            <Text style={[styles.actionButtonText, { color: '#475569' }]}>Replace with File</Text>
                        </TouchableOpacity>
                    </View>

                    {isMediaModified && (
                        <TouchableOpacity style={styles.revertButton} onPress={handleRevertMedia}>
                            <Text style={styles.revertButtonText}>↺ Revert to Original Media</Text>
                        </TouchableOpacity>
                    )}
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
                        style={[styles.submitButton, (submitting || !title || !description) && styles.submitButtonDisabled]}
                        onPress={handleSubmit}
                        disabled={submitting || !title || !description}
                    >
                        {submitting ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <LinearGradient
                                colors={[theme.colors.gradientStart, theme.colors.gradientEnd]}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
                                style={styles.gradientButton}
                            >
                                <Text style={styles.submitButtonText}>Save Changes</Text>
                            </LinearGradient>
                        )}
                    </TouchableOpacity>
                </View>

            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8fafc',
    },
    centerContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#f8fafc',
    },
    loadingText: {
        marginTop: 16,
        color: '#64748b',
    },
    content: {
        padding: 20,
        paddingBottom: 40,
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
    previewImage: {
        width: '100%',
        height: '100%',
    },
    previewPlaceholder: {
        width: '100%',
        height: '100%',
        alignItems: 'center',
        justifyContent: 'center',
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
    badge: {
        position: 'absolute',
        top: 12,
        right: 12,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 16,
        flexDirection: 'row',
        alignItems: 'center',
        zIndex: 10,
    },
    badgeText: {
        color: '#fff',
        fontWeight: '700',
        fontSize: 12,
    },
    modifiedBadge: {
        position: 'absolute',
        top: 12,
        left: 12,
        backgroundColor: '#ef4444',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
        zIndex: 10,
    },
    modifiedText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 10,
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
    revertButton: {
        marginTop: 12,
        alignItems: 'center',
        padding: 8,
    },
    revertButtonText: {
        color: '#64748b',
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
