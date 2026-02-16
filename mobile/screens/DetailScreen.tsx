import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    Image,
    ScrollView,
    Alert,
    ActivityIndicator,
    StyleSheet,
    StatusBar,
    Linking,
    Platform
} from 'react-native';

import { getObject, deleteObject, type ObjectDto, MediaType } from '../lib/api';
import { getSocket } from '../lib/socket';
import { Skeleton } from '../components/Skeleton';
import { MediaPreview } from '../components/MediaPreview';
import { theme } from '../lib/theme';
import { LinearGradient } from 'expo-linear-gradient';
import { useAlert } from '../context/AlertContext';

export default function DetailScreen({ route, navigation }: any) {
    const { id } = route.params;
    const [object, setObject] = useState<ObjectDto | null>(null);
    const [loading, setLoading] = useState(true);
    const [deleting, setDeleting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const { showAlert } = useAlert();

    useEffect(() => {
        async function fetchObject() {
            try {
                const data = await getObject(id);
                setObject(data);
            } catch (err) {
                setError('Failed to load object');
                console.error(err);
            } finally {
                setLoading(false);
            }
        }

        fetchObject();

        const socket = getSocket();

        socket.on('object:updated', ({ object: updatedObject }: { object: ObjectDto }) => {
            if (updatedObject._id === id) {
                setObject(updatedObject);
            }
        });

        socket.on('object:deleted', ({ objectId }: { objectId: string }) => {
            if (objectId === id) {
                navigation.goBack();
            }
        });

        return () => {
            socket.off('object:updated');
            socket.off('object:deleted');
        };
    }, [id, navigation]);

    const handleDelete = () => {
        showAlert({
            title: 'Delete Object',
            message: 'Are you sure you want to delete this object? This action cannot be undone.',
            type: 'warning',
            buttons: [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        setDeleting(true);
                        try {
                            await deleteObject(id);
                            // Navigation handled by socket event usually, but add manual fallback
                            navigation.goBack();
                        } catch (err) {
                            showAlert({
                                title: 'Error',
                                message: 'Failed to delete object',
                                type: 'error'
                            });
                            console.error(err);
                            setDeleting(false);
                        }
                    },
                },
            ]
        });
    };

    const getMediaBadge = (mediaType: MediaType) => {
        const badges = {
            [MediaType.IMAGE]: { color: '#3b82f6', icon: '🖼️', label: 'Image' },
            [MediaType.VIDEO]: { color: '#a855f7', icon: '🎬', label: 'Video' },
            [MediaType.AUDIO]: { color: '#22c55e', icon: '🎵', label: 'Audio' },
            [MediaType.DOCUMENT]: { color: '#f97316', icon: '📄', label: 'Document' },
        };
        return badges[mediaType] || { color: '#64748b', icon: '📦', label: 'File' };
    };

    if (loading) {
        return (
            <View style={styles.container}>
                <View style={[styles.mediaContainer, { backgroundColor: '#f1f5f9' }]}>
                    <Skeleton height="100%" style={{ borderRadius: 0 }} />
                </View>
                <View style={styles.content}>
                    <Skeleton width="80%" height={32} style={{ marginBottom: 16 }} />
                    <Skeleton width="50%" height={16} style={{ marginBottom: 32 }} />
                    <Skeleton width="100%" height={16} style={{ marginBottom: 8 }} />
                    <Skeleton width="100%" height={16} style={{ marginBottom: 8 }} />
                    <Skeleton width="90%" height={16} style={{ marginBottom: 8 }} />
                    <Skeleton width="70%" height={16} style={{ marginBottom: 32 }} />
                </View>
            </View>
        );
    }

    if (error || !object) {
        return (
            <View style={styles.centerContainer}>
                <Text style={styles.errorText}>{error || 'Object not found'}</Text>
                <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                    <Text style={styles.backButtonText}>Go Back</Text>
                </TouchableOpacity>
            </View>
        );
    }

    const badge = getMediaBadge(object.mediaType);

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
            <ScrollView style={styles.scrollView} contentContainerStyle={{ paddingBottom: 40 }} bounces={false}>
                {/* Immersive Header */}
                <View style={styles.mediaContainer}>
                    <MediaPreview
                        mediaUrl={object.mediaUrl}
                        mediaType={object.mediaType}
                        style={styles.media}
                    />

                    {/* Header Overlay Gradient (only for images/videos to ensure text readability) */}
                    {(object.mediaType === MediaType.IMAGE || object.mediaType === MediaType.VIDEO) && (
                        <LinearGradient
                            colors={['rgba(0,0,0,0.6)', 'transparent', 'transparent']}
                            style={styles.headerGradient}
                        />
                    )}

                    {/* Back Button */}
                    <TouchableOpacity
                        style={styles.floatingBackButton}
                        onPress={() => navigation.goBack()}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                        <Text style={styles.backIcon}>←</Text>
                    </TouchableOpacity>

                    {/* Download/Open External Link Button (for non-visual media) */}
                    {(object.mediaType === MediaType.DOCUMENT || object.mediaType === MediaType.AUDIO) && (
                        <TouchableOpacity
                            style={styles.openButton}
                            onPress={() => Linking.openURL(object.mediaUrl)}
                        >
                            <Text style={styles.openButtonText}>Fixed External Link ↗</Text>
                        </TouchableOpacity>
                    )}
                </View>

                {/* Content Body */}
                <View style={styles.content}>
                    <View style={styles.headerRow}>
                        <View style={[styles.badge, { backgroundColor: badge.color }]}>
                            <Text style={styles.badgeText}>{badge.icon} {badge.label}</Text>
                        </View>
                        <Text style={styles.date}>
                            {new Date(object.createdAt).toLocaleDateString(undefined, {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric',
                            })}
                        </Text>
                    </View>

                    <Text style={styles.title}>{object.title}</Text>

                    <View style={styles.divider} />

                    <Text style={styles.sectionTitle}>Description</Text>
                    <Text style={styles.description}>{object.description}</Text>

                    {/* Actions */}
                    <View style={styles.actionsContainer}>
                        <TouchableOpacity
                            style={styles.editButton}
                            onPress={() => navigation.navigate('Edit', { id: object._id })}
                        >
                            <Text style={styles.editButtonText}>✏️ Edit Details</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.deleteButton, deleting && styles.deleteButtonDisabled]}
                            onPress={handleDelete}
                            disabled={deleting}
                        >
                            {deleting ? (
                                <ActivityIndicator color="#ef4444" />
                            ) : (
                                <Text style={styles.deleteButtonText}>🗑️ Delete Object</Text>
                            )}
                        </TouchableOpacity>
                    </View>

                    <Text style={styles.idText}>ID: {object._id}</Text>
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    scrollView: {
        flex: 1,
    },
    centerContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#f8fafc',
        padding: 24,
    },
    errorText: {
        color: '#ef4444',
        fontSize: 18,
        fontWeight: '600',
        marginBottom: 16,
    },
    backButton: {
        paddingHorizontal: 24,
        paddingVertical: 12,
        backgroundColor: '#e2e8f0',
        borderRadius: 8,
    },
    backButtonText: {
        color: '#0f172a',
        fontWeight: '600',
    },
    mediaContainer: {
        position: 'relative',
        width: '100%',
        height: 350,
        backgroundColor: '#0f172a',
    },
    media: {
        width: '100%',
        height: '100%',
    },
    placeholderMedia: {
        width: '100%',
        height: '100%',
        alignItems: 'center',
        justifyContent: 'center',
    },
    placeholderIcon: {
        fontSize: 80,
    },
    headerGradient: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 100,
    },
    floatingBackButton: {
        position: 'absolute',
        top: Platform.OS === 'ios' ? 60 : 60, // Significantly increased top margin for all platforms
        left: 20,
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.2)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    backIcon: {
        color: '#fff',
        fontSize: 24,
        fontWeight: 'bold',
        marginTop: -2,
    },
    openButton: {
        position: 'absolute',
        bottom: 48, // Raised to clear the content sheet overlap (32px + padding)
        right: 20,
        backgroundColor: 'rgba(255,255,255,0.9)',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 4,
    },
    openButtonText: {
        color: '#0f172a',
        fontWeight: '600',
        fontSize: 14,
    },
    content: {
        padding: 24,
        borderTopLeftRadius: 32,
        borderTopRightRadius: 32,
        marginTop: -32,
        backgroundColor: '#fff',
        minHeight: 500,
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    badge: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 16,
        flexDirection: 'row',
        alignItems: 'center',
    },
    badgeText: {
        color: '#fff',
        fontWeight: '700',
        fontSize: 12,
    },
    date: {
        fontSize: 14,
        color: '#64748b',
        fontWeight: '500',
    },
    title: {
        fontSize: 28,
        fontWeight: '800',
        color: '#0f172a',
        marginBottom: 24,
        lineHeight: 34,
    },
    divider: {
        height: 1,
        backgroundColor: '#f1f5f9',
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#0f172a',
        marginBottom: 12,
    },
    description: {
        fontSize: 16,
        color: '#475569',
        lineHeight: 26,
        marginBottom: 40,
    },
    actionsContainer: {
        gap: 16,
        marginBottom: 32,
    },
    editButton: {
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#e2e8f0',
        borderRadius: 16,
        paddingVertical: 16,
        alignItems: 'center',
    },
    editButtonText: {
        color: '#0f172a',
        fontWeight: '600',
        fontSize: 16,
    },
    deleteButton: {
        backgroundColor: '#fef2f2',
        borderRadius: 16,
        paddingVertical: 16,
        alignItems: 'center',
    },
    deleteButtonDisabled: {
        opacity: 0.6,
    },
    deleteButtonText: {
        color: '#ef4444',
        fontWeight: '600',
        fontSize: 16,
    },
    idText: {
        textAlign: 'center',
        color: '#94a3b8',
        fontSize: 12,
        fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    },
});
