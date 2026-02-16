import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    TextInput,
    FlatList,
    TouchableOpacity,
    Image,
    RefreshControl,
    StyleSheet,
    ScrollView,
} from 'react-native';
import { getObjects, type ObjectDto, MediaType } from '../lib/api';
import { getSocket } from '../lib/socket';
import { Skeleton } from '../components/Skeleton';
import { theme } from '../lib/theme';
import { LinearGradient } from 'expo-linear-gradient';

// Types for filter
type FilterType = 'all' | MediaType;

const FILTERS: { id: FilterType; label: string; icon: string }[] = [
    { id: 'all', label: 'All', icon: '🔍' },
    { id: MediaType.IMAGE, label: 'Images', icon: '🖼️' },
    { id: MediaType.VIDEO, label: 'Videos', icon: '🎬' },
    { id: MediaType.AUDIO, label: 'Audio', icon: '🎵' },
    { id: MediaType.DOCUMENT, label: 'Docs', icon: '📄' },
];

export default function HomeScreen({ navigation }: any) {
    const [objects, setObjects] = useState<ObjectDto[]>([]);
    const [allObjects, setAllObjects] = useState<ObjectDto[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeFilter, setActiveFilter] = useState<FilterType>('all');

    const fetchObjects = async () => {
        try {
            const data = await getObjects();
            setAllObjects(data.objects);
            // Apply current filter immediately if needed, but useEffect handles it generally
            const filtered = applyFilters(data.objects, searchQuery, activeFilter);
            setObjects(filtered);
            setError(null);
        } catch (err: any) {
            console.error('Failed to fetch objects:', err);

            if (err.code === 'ERR_NETWORK' || err.message?.includes('Network Error')) {
                setError('Unable to connect to server.\nPlease check if the API is running and your network connection.');
            } else if (err.response?.status === 404) {
                setError('API endpoint not found.\nPlease check the API URL in .env file.');
            } else {
                setError('Failed to load objects.\nPlease try again later.');
            }
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const applyFilters = (data: ObjectDto[], query: string, filter: FilterType) => {
        let filtered = data;

        // 1. Search Query
        if (query.trim()) {
            const q = query.toLowerCase();
            filtered = filtered.filter(
                (obj) =>
                    obj.title.toLowerCase().includes(q) ||
                    obj.description.toLowerCase().includes(q)
            );
        }

        // 2. Type Filter
        if (filter !== 'all') {
            filtered = filtered.filter((obj) => obj.mediaType === filter);
        }
        return filtered;
    };

    useEffect(() => {
        fetchObjects();

        const socket = getSocket();

        socket.on('object:created', ({ object }: { object: ObjectDto }) => {
            setAllObjects((prev) => [object, ...prev]);
        });

        socket.on('object:updated', ({ object }: { object: ObjectDto }) => {
            setAllObjects((prev) => prev.map((obj) => (obj._id === object._id ? object : obj)));
        });

        socket.on('object:deleted', ({ objectId }: { objectId: string }) => {
            setAllObjects((prev) => prev.filter((obj) => obj._id !== objectId));
        });

        return () => {
            socket.off('object:created');
            socket.off('object:updated');
            socket.off('object:deleted');
        };
    }, []);

    // Filter Logic
    useEffect(() => {
        const timer = setTimeout(() => {
            const filtered = applyFilters(allObjects, searchQuery, activeFilter);
            setObjects(filtered);
        }, 300);

        return () => clearTimeout(timer);
    }, [searchQuery, activeFilter, allObjects]);

    const onRefresh = () => {
        setRefreshing(true);
        fetchObjects();
    };

    const getMediaBadge = (mediaType: string) => {
        const badges: any = {
            [MediaType.IMAGE]: { color: '#3b82f6', icon: '🖼️', label: 'Image' },
            [MediaType.VIDEO]: { color: '#a855f7', icon: '🎬', label: 'Video' },
            [MediaType.AUDIO]: { color: '#22c55e', icon: '🎵', label: 'Audio' },
            [MediaType.DOCUMENT]: { color: '#f97316', icon: '📄', label: 'Doc' },
        };
        return badges[mediaType] || { color: '#64748b', icon: '📦', label: 'File' };
    };

    if (loading) {
        return (
            <View style={styles.container}>
                <View style={styles.headerContainer}>
                    <Skeleton height={48} borderRadius={12} style={{ marginBottom: 16 }} />
                    <View style={{ flexDirection: 'row', gap: 8 }}>
                        <Skeleton width={80} height={32} borderRadius={16} />
                        <Skeleton width={80} height={32} borderRadius={16} />
                        <Skeleton width={80} height={32} borderRadius={16} />
                    </View>
                </View>
                <View style={styles.listContent}>
                    {[1, 2, 3].map((key) => (
                        <View key={key} style={styles.card}>
                            <Skeleton height={200} style={{ borderRadius: 0 }} />
                            <View style={styles.cardContent}>
                                <Skeleton width="70%" height={24} style={{ marginBottom: 8 }} />
                                <Skeleton width="90%" height={16} style={{ marginBottom: 4 }} />
                                <Skeleton width="40%" height={12} />
                            </View>
                        </View>
                    ))}
                </View>
            </View>
        );
    }

    if (error) {
        return (
            <View style={styles.centerContainer}>
                <View style={styles.errorCard}>
                    <Text style={styles.errorEmoji}>⚠️</Text>
                    <Text style={styles.errorTitle}>Connection Error</Text>
                    <Text style={styles.errorMessage}>{error}</Text>
                    <TouchableOpacity
                        style={styles.retryButton}
                        onPress={() => {
                            setLoading(true);
                            setError(null);
                            fetchObjects();
                        }}
                    >
                        <Text style={styles.retryButtonText}>Retry Connection</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

    const renderItem = ({ item }: { item: ObjectDto }) => {
        const badge = getMediaBadge(item.mediaType);

        return (
            <TouchableOpacity
                style={styles.card}
                activeOpacity={0.9}
                onPress={() => navigation.navigate('Detail', { id: item._id })}
            >
                <View style={styles.imageContainer}>
                    {item.mediaType === MediaType.IMAGE ? (
                        <Image source={{ uri: item.mediaUrl }} style={styles.cardImage} resizeMode="cover" />
                    ) : (
                        <View style={[styles.placeholderContainer,
                        item.mediaType === MediaType.VIDEO && { backgroundColor: '#f3e8ff' },
                        item.mediaType === MediaType.AUDIO && { backgroundColor: '#dcfce7' },
                        item.mediaType === MediaType.DOCUMENT && { backgroundColor: '#ffedd5' }
                        ]}>
                            <Text style={styles.placeholderIcon}>{badge.icon}</Text>
                        </View>
                    )}

                    {/* Gradient Overlay */}
                    <LinearGradient
                        colors={['transparent', 'rgba(0,0,0,0.4)']}
                        style={styles.gradientOverlay}
                    />

                    <View style={styles.mediaBadgeContainer}>
                        <View style={[styles.mediaBadge, { backgroundColor: 'rgba(255,255,255,0.95)' }]}>
                            <Text style={[styles.badgeText, { color: badge.color }]}>{badge.label}</Text>
                        </View>
                    </View>
                </View>

                <View style={styles.cardContent}>
                    <View style={styles.cardHeader}>
                        <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
                        <Text style={styles.cardDate}>{new Date(item.createdAt).toLocaleDateString()}</Text>
                    </View>
                    <Text style={styles.cardDescription} numberOfLines={2}>
                        {item.description}
                    </Text>
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <View style={styles.container}>
            <View style={styles.headerContainer}>
                {/* Custom Branding Header */}
                <View style={styles.brandingContainer}>
                    <View>
                        <Text style={styles.greetingText}>Welcome back,</Text>
                        <Text style={styles.brandTitle}>Heyama Objects</Text>
                    </View>
                    <View style={styles.avatarContainer}>
                        <Text style={styles.avatarText}>R</Text>
                    </View>
                </View>

                <TextInput
                    style={styles.searchInput}
                    placeholder="Search objects..."
                    placeholderTextColor="#94a3b8"
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                />

                {/* Filter Chips */}
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.filterContainer}
                >
                    {FILTERS.map((filter) => {
                        const isActive = activeFilter === filter.id;
                        return (
                            <TouchableOpacity
                                key={filter.id}
                                style={[
                                    styles.filterChip,
                                    isActive && styles.filterChipActive
                                ]}
                                onPress={() => setActiveFilter(filter.id)}
                            >
                                <Text style={[styles.filterText, isActive && styles.filterTextActive]}>
                                    {filter.icon} {filter.label}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </ScrollView>
            </View>

            <FlatList
                data={objects}
                renderItem={renderItem}
                keyExtractor={(item) => item._id}
                contentContainerStyle={styles.listContent}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.colors.primary} />}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <View style={styles.emptyIconContainer}>
                            <Text style={styles.emptyEmoji}>
                                {searchQuery || activeFilter !== 'all' ? '🔍' : '✨'}
                            </Text>
                        </View>
                        <Text style={styles.emptyTitle}>
                            {searchQuery || activeFilter !== 'all' ? 'No matches found' : 'Your collection is empty'}
                        </Text>
                        <Text style={styles.emptySubtitle}>
                            {searchQuery || activeFilter !== 'all'
                                ? 'Try adjusting filters or search terms.'
                                : 'Start by creating your first object.'}
                        </Text>
                        {!searchQuery && activeFilter === 'all' && (
                            <TouchableOpacity
                                style={styles.emptyButton}
                                onPress={() => navigation.navigate('Create')}
                            >
                                <Text style={styles.emptyButtonText}>Create Now</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                }
            />

            <TouchableOpacity
                style={styles.fab}
                onPress={() => navigation.navigate('Create')}
                activeOpacity={0.8}
            >
                <Text style={styles.fabText}>+</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8fafc',
    },
    headerContainer: {
        backgroundColor: '#fff',
        paddingTop: 48, // Increased for status bar
        paddingBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#f1f5f9',
        zIndex: 10,
    },
    brandingContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginBottom: 16,
    },
    greetingText: {
        fontSize: 14,
        color: '#64748b',
        fontWeight: '500',
    },
    brandTitle: {
        fontSize: 24,
        fontWeight: '800',
        color: '#0f172a',
    },
    avatarContainer: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#f1f5f9',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: '#e2e8f0',
    },
    avatarText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: theme.colors.primary,
    },
    searchInput: {
        backgroundColor: '#f1f5f9',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 12,
        fontSize: 16,
        marginHorizontal: 16,
        marginBottom: 12,
        color: '#0f172a',
    },
    filterContainer: {
        paddingHorizontal: 16,
        gap: 8,
        paddingBottom: 4,
    },
    filterChip: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#e2e8f0',
        marginRight: 8,
    },
    filterChipActive: {
        backgroundColor: theme.colors.primary,
        borderColor: theme.colors.primary,
    },
    filterText: {
        fontSize: 14,
        fontWeight: '500',
        color: '#64748b',
    },
    filterTextActive: {
        color: '#ffffff',
    },
    centerContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#f8fafc',
        padding: 24,
    },
    errorCard: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 24,
        width: '100%',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 4,
    },
    errorEmoji: { fontSize: 48, marginBottom: 16 },
    errorTitle: { fontSize: 20, fontWeight: 'bold', color: '#0f172a', marginBottom: 8 },
    errorMessage: { color: '#ef4444', textAlign: 'center', marginBottom: 24 },
    retryButton: {
        backgroundColor: theme.colors.primary,
        borderRadius: 12,
        paddingVertical: 12,
        paddingHorizontal: 24,
    },
    retryButtonText: { color: '#fff', fontWeight: '600' },
    listContent: {
        padding: 16,
        paddingBottom: 100, // Space for FAB
    },
    card: {
        backgroundColor: '#fff',
        borderRadius: 16,
        marginBottom: 20,
        overflow: 'hidden',
        shadowColor: '#64748b',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.08,
        shadowRadius: 16,
        elevation: 3,
        borderWidth: 1,
        borderColor: '#f1f5f9',
    },
    imageContainer: {
        position: 'relative',
        width: '100%',
        height: 200,
        backgroundColor: '#f8fafc',
    },
    cardImage: {
        width: '100%',
        height: '100%',
    },
    placeholderContainer: {
        width: '100%',
        height: '100%',
        alignItems: 'center',
        justifyContent: 'center',
    },
    placeholderIcon: {
        fontSize: 64,
    },
    gradientOverlay: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 80,
    },
    mediaBadgeContainer: {
        position: 'absolute',
        top: 12,
        right: 12,
    },
    mediaBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
    },
    badgeText: {
        fontSize: 12,
        fontWeight: 'bold',
    },
    cardContent: {
        padding: 16,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 6,
    },
    cardTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#0f172a',
        flex: 1,
        marginRight: 8,
    },
    cardDate: {
        fontSize: 12,
        color: '#94a3b8',
        fontWeight: '500',
    },
    cardDescription: {
        fontSize: 14,
        color: '#64748b',
        lineHeight: 20,
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 64,
        paddingHorizontal: 32,
    },
    emptyIconContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#f1f5f9',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 24,
    },
    emptyEmoji: { fontSize: 32 },
    emptyTitle: { fontSize: 20, fontWeight: 'bold', color: '#0f172a', marginBottom: 8, textAlign: 'center' },
    emptySubtitle: { fontSize: 16, color: '#64748b', textAlign: 'center', marginBottom: 24, lineHeight: 24 },
    emptyButton: {
        backgroundColor: theme.colors.primary,
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 12,
        shadowColor: theme.colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4,
    },
    emptyButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
    fab: {
        position: 'absolute',
        bottom: 24,
        right: 24,
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: theme.colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: theme.colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
        elevation: 8,
    },
    fabText: {
        color: '#fff',
        fontSize: 32,
        marginTop: -4,
    },
});
