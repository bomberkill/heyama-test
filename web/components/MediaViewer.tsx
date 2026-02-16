import Image from 'next/image';
import { MediaType } from '@/lib/api';

interface MediaViewerProps {
    mediaUrl: string;
    mediaType: MediaType;
    mimeType: string;
    alt: string;
    className?: string;
    showBadge?: boolean;
}

const MEDIA_BADGE_COLORS = {
    [MediaType.IMAGE]: 'bg-blue-500',
    [MediaType.VIDEO]: 'bg-purple-500',
    [MediaType.AUDIO]: 'bg-green-500',
    [MediaType.DOCUMENT]: 'bg-orange-500',
};

const MEDIA_ICONS = {
    [MediaType.IMAGE]: '🖼️',
    [MediaType.VIDEO]: '🎬',
    [MediaType.AUDIO]: '🎵',
    [MediaType.DOCUMENT]: '📄',
};

export default function MediaViewer({
    mediaUrl,
    mediaType,
    mimeType,
    alt,
    className = '',
    showBadge = true,
}: MediaViewerProps) {
    const badgeColor = MEDIA_BADGE_COLORS[mediaType];
    const icon = MEDIA_ICONS[mediaType];

    return (
        <div className={`relative ${className}`}>
            {/* Media Badge */}
            {showBadge && (
                <div className={`absolute top-2 right-2 ${badgeColor} text-white px-3 py-1 rounded-full text-sm font-semibold z-10 shadow-lg flex items-center gap-1`}>
                    <span>{icon}</span>
                    <span className="capitalize">{mediaType}</span>
                </div>
            )}

            {/* Media Content */}
            {mediaType === MediaType.IMAGE && (
                <Image
                    src={mediaUrl}
                    alt={alt}
                    fill
                    className="object-cover"
                />
            )}

            {mediaType === MediaType.VIDEO && (
                <video
                    src={mediaUrl}
                    controls
                    className="w-full h-full object-cover"
                >
                    Your browser does not support the video tag.
                </video>
            )}

            {mediaType === MediaType.AUDIO && (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-green-50 to-green-100 p-8">
                    <div className="w-full">
                        <div className="text-center mb-4">
                            <span className="text-6xl">{icon}</span>
                            <p className="text-green-700 font-semibold mt-2">Audio File</p>
                        </div>
                        <audio
                            src={mediaUrl}
                            controls
                            className="w-full"
                        >
                            Your browser does not support the audio tag.
                        </audio>
                    </div>
                </div>
            )}

            {mediaType === MediaType.DOCUMENT && (
                <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-orange-50 to-orange-100 p-8">
                    <span className="text-8xl mb-4">{icon}</span>
                    <p className="text-orange-700 font-semibold mb-2">Document</p>
                    <p className="text-orange-600 text-sm">{mimeType}</p>
                </div>
            )}
        </div>
    );
}
