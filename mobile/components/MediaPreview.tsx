import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { LinearGradient } from 'expo-linear-gradient';
import { MediaType } from '../lib/api';

interface MediaPreviewProps {
    mediaUrl: string;
    mediaType: MediaType;
    style?: any;
    onToggleControls?: (visible: boolean) => void;
}

const formatTime = (seconds: number) => {
    if (!seconds && seconds !== 0) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
};

const VideoPreview = ({ mediaUrl, style }: { mediaUrl: string, style: any }) => {
    const player = useVideoPlayer(mediaUrl, player => {
        player.loop = true;
        player.play();
    });

    return (
        <View style={[style, { backgroundColor: '#000' }]}>
            <VideoView
                style={{ width: '100%', height: '100%' }}
                player={player}
                fullscreenOptions={{ enable: true }}
                allowsPictureInPicture
                nativeControls={true}
                contentFit="contain"
            />
        </View>
    );
};

const AudioPreview = ({ mediaUrl, style }: { mediaUrl: string, style: any }) => {
    const player = useAudioPlayer(mediaUrl);
    const status = useAudioPlayerStatus(player);

    const togglePlayback = () => {
        if (status.playing) {
            player.pause();
        } else {
            player.play();
        }
    };

    const progress = status.duration > 0 ? (status.currentTime / status.duration) * 100 : 0;

    return (
        <LinearGradient
            colors={['#dcfce7', '#bbf7d0']}
            style={[styles.audioContainer, style]}
        >
            <View style={styles.audioContent}>
                <View style={styles.iconContainer}>
                    <Text style={styles.largeIcon}>🎵</Text>
                </View>

                <View style={styles.audioControls}>
                    <TouchableOpacity style={styles.playButton} onPress={togglePlayback}>
                        <Text style={styles.playIcon}>{status.playing ? '⏸️' : '▶️'}</Text>
                    </TouchableOpacity>

                    <View style={styles.progressContainer}>
                        <View style={styles.progressBar}>
                            <View
                                style={[
                                    styles.progressFill,
                                    { width: `${progress}%` }
                                ]}
                            />
                        </View>
                        <View style={styles.timeRow}>
                            <Text style={styles.timeText}>{formatTime(status.currentTime)}</Text>
                            <Text style={styles.timeText}>{formatTime(status.duration)}</Text>
                        </View>
                    </View>
                </View>
            </View>
        </LinearGradient>
    );
};

export const MediaPreview: React.FC<MediaPreviewProps> = ({ mediaUrl, mediaType, style }) => {
    const isImage = mediaType === MediaType.IMAGE || (mediaType && mediaType.toString().toLowerCase().startsWith('image'));
    const isVideo = mediaType === MediaType.VIDEO || (mediaType && mediaType.toString().toLowerCase().startsWith('video'));
    const isAudio = mediaType === MediaType.AUDIO || (mediaType && mediaType.toString().toLowerCase().startsWith('audio'));
    const isDocument = mediaType === MediaType.DOCUMENT || (mediaType && mediaType.toString().toLowerCase().startsWith('application')) || (mediaType && mediaType.toString().toLowerCase().startsWith('text'));

    if (isImage) {
        return (
            <Image
                source={{ uri: mediaUrl }}
                style={{ width: '100%', height: '100%' }}
                resizeMode="cover"
            />
        );
    }

    if (isVideo) {
        return <VideoPreview mediaUrl={mediaUrl} style={style} />;
    }

    if (isAudio) {
        return <AudioPreview mediaUrl={mediaUrl} style={style} />;
    }

    if (isDocument) {
        return (
            <LinearGradient
                colors={['#fed7aa', '#fdba74']}
                style={[styles.documentContainer, style]}
            >
                <View style={styles.iconContainer}>
                    <Text style={styles.largeIcon}>📄</Text>
                </View>
                <Text style={styles.docText}>Document Preview Available via Link</Text>
            </LinearGradient>
        );
    }

    return (
        <View style={[style, { backgroundColor: '#fee2e2', justifyContent: 'center', alignItems: 'center', padding: 10 }]}>
            <Text style={{ color: 'red', fontWeight: 'bold' }}>Media Type Unknown</Text>
            <Text style={{ fontSize: 10 }}>Type: {String(mediaType)}</Text>
            <Text style={{ fontSize: 10 }}>URL: {mediaUrl}</Text>
        </View>
    );
};

const styles = StyleSheet.create({
    media: {
        width: '100%',
        height: '100%',
        backgroundColor: '#000',
    },
    audioContainer: {
        width: '100%',
        height: '100%',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
    },
    audioContent: {
        width: '100%',
        maxWidth: 400,
        backgroundColor: 'rgba(255,255,255,0.3)',
        padding: 20,
        borderRadius: 20,
        alignItems: 'center',
    },
    iconContainer: {
        marginBottom: 20,
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: 'rgba(255,255,255,0.5)',
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    largeIcon: {
        fontSize: 40,
    },
    audioControls: {
        flexDirection: 'row',
        alignItems: 'center',
        width: '100%',
        gap: 16,
    },
    playButton: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: '#fff',
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    playIcon: {
        fontSize: 20,
        marginLeft: 2,
    },
    progressContainer: {
        flex: 1,
    },
    progressBar: {
        height: 6,
        backgroundColor: 'rgba(0,0,0,0.1)',
        borderRadius: 3,
        marginBottom: 6,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        backgroundColor: '#15803d',
        borderRadius: 3,
    },
    timeRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    timeText: {
        fontSize: 12,
        color: '#14532d',
        fontVariant: ['tabular-nums'],
    },
    documentContainer: {
        width: '100%',
        height: '100%',
        alignItems: 'center',
        justifyContent: 'center',
    },
    docText: {
        marginTop: 16,
        color: '#7c2d12',
        fontWeight: '600',
        fontSize: 16,
    }
});
