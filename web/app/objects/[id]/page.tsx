'use client';

import { use, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getObject, deleteObject, type ObjectDto } from '@/lib/api';
import { getSocket } from '@/lib/socket';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { ArrowLeft, Pencil, Trash2, Calendar, Clock, Download, ExternalLink } from 'lucide-react';
import MediaViewer from '@/components/MediaViewer';
import { getMediaTypeLabel } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';

export default function ObjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const router = useRouter();
    const { id } = use(params);
    const [object, setObject] = useState<ObjectDto | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [deleting, setDeleting] = useState(false);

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
                router.push('/');
            }
        });

        return () => {
            socket.off('object:updated');
            socket.off('object:deleted');
        };
    }, [id, router]);

    const handleDelete = async () => {
        setDeleting(true);
        try {
            await deleteObject(id);
            router.push('/');
        } catch (err) {
            console.error('Failed to delete object:', err);
            alert('Failed to delete object');
            setDeleting(false);
            setDeleteDialogOpen(false);
        }
    };

    if (loading) {
        return (
            <main className="min-h-screen p-4 md:p-8 bg-slate-50/50">
                <div className="max-w-6xl mx-auto">
                    <div className="flex items-center justify-between mb-8">
                        <Skeleton className="h-10 w-32" />
                        <div className="flex gap-2">
                            <Skeleton className="h-10 w-24" />
                            <Skeleton className="h-10 w-24" />
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                        <div className="md:col-span-8">
                            <Skeleton className="w-full aspect-video rounded-xl" />
                        </div>
                        <div className="md:col-span-4 space-y-6">
                            <Skeleton className="h-12 w-3/4" />
                            <Skeleton className="h-24 w-full" />
                            <Skeleton className="h-32 w-full" />
                        </div>
                    </div>
                </div>
            </main>
        );
    }

    if (error || !object) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-slate-900 mb-2">Object Not Found</h2>
                    <p className="text-slate-500 mb-6">{error || 'The object you are looking for does not exist.'}</p>
                    <Link href="/">
                        <Button>Back to Home</Button>
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <main className="min-h-screen p-4 md:p-8 bg-slate-50/50">
            <div className="max-w-6xl mx-auto">
                {/* Header Navigation */}
                <div className="flex items-center justify-between mb-8">
                    <Link href="/">
                        <Button variant="ghost" className="hover:bg-slate-100">
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Back to Gallery
                        </Button>
                    </Link>

                    <div className="flex gap-2">
                        <Link href={`/edit/${object._id}`}>
                            <Button variant="secondary" className="bg-white hover:bg-slate-50 border border-slate-200 shadow-sm">
                                <Pencil className="w-4 h-4 mr-2" />
                                Edit Object
                            </Button>
                        </Link>
                        <Button
                            variant="destructive"
                            onClick={() => setDeleteDialogOpen(true)}
                            className="bg-red-50 text-red-600 hover:bg-red-100 border border-red-100 shadow-sm"
                        >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete
                        </Button>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Main Content Column (Left on Desktop) */}
                    <div className="lg:col-span-8 space-y-6">
                        {/* Media Preview Card */}
                        <Card className="overflow-hidden border-slate-200 shadow-sm bg-black/5">
                            <div className="relative w-full aspect-video flex items-center justify-center bg-slate-900">
                                <MediaViewer
                                    mediaUrl={object.mediaUrl}
                                    mediaType={object.mediaType}
                                    mimeType={object.mimeType}
                                    alt={object.title}
                                    className="w-full h-full object-contain"
                                />
                            </div>
                        </Card>

                        {/* Description Card */}
                        <Card className="border-slate-200 shadow-sm">
                            <CardHeader>
                                <CardTitle>Description</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">
                                    {object.description}
                                </p>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Sidebar Column (Right on Desktop) */}
                    <div className="lg:col-span-4 space-y-6">
                        {/* Object Info Card */}
                        <Card className="border-slate-200 shadow-sm h-fit sticky top-8">
                            <CardHeader className="pb-4">
                                <div className="flex items-start justify-between gap-4">
                                    <h1 className="text-2xl font-bold text-slate-900 leading-tight">
                                        {object.title}
                                    </h1>
                                </div>
                                <div className="flex flex-wrap gap-2 mt-2">
                                    <Badge variant="secondary" className="capitalize">
                                        {getMediaTypeLabel(object.mediaType, object.mimeType)}
                                    </Badge>
                                    <Badge variant="outline" className="font-mono text-xs text-slate-500">
                                        ID: {object._id.slice(-6)}
                                    </Badge>
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div className="space-y-4 pt-2 border-t border-slate-100">
                                    <div className="flex items-center text-sm text-slate-600">
                                        <Calendar className="w-4 h-4 mr-3 text-slate-400" />
                                        <div>
                                            <p className="font-medium text-slate-900">Created</p>
                                            <p>{new Date(object.createdAt).toLocaleDateString(undefined, { dateStyle: 'long' })}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center text-sm text-slate-600">
                                        <Clock className="w-4 h-4 mr-3 text-slate-400" />
                                        <div>
                                            <p className="font-medium text-slate-900">Last Updated</p>
                                            <p>{new Date(object.updatedAt).toLocaleDateString(undefined, { dateStyle: 'long' })}</p>
                                        </div>
                                    </div>
                                </div>

                                {object.mediaType === 'document' && (
                                    <div className="pt-4 border-t border-slate-100">
                                        <a
                                            href={object.mediaUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="w-full inline-flex items-center justify-center bg-slate-900 hover:bg-slate-800 text-white px-4 py-3 rounded-lg font-medium transition-all shadow-sm hover:shadow"
                                        >
                                            <Download className="w-4 h-4 mr-2" />
                                            Download Document
                                        </a>
                                    </div>
                                )}

                                {object.mediaType !== 'document' && (
                                    <div className="pt-4 border-t border-slate-100">
                                        <a
                                            href={object.mediaUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="w-full inline-flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-slate-50 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                                        >
                                            <ExternalLink className="w-3 h-3 mr-2" />
                                            Open Original File
                                        </a>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>

                {/* Delete Confirmation Dialog */}
                <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Delete Object</DialogTitle>
                            <DialogDescription>
                                Are you sure you want to delete <span className="font-semibold text-slate-900">"{object.title}"</span>? This action cannot be undone.
                            </DialogDescription>
                        </DialogHeader>
                        <DialogFooter className="gap-2 sm:gap-0">
                            <Button
                                variant="outline"
                                onClick={() => setDeleteDialogOpen(false)}
                                disabled={deleting}
                            >
                                Cancel
                            </Button>
                            <Button
                                variant="destructive"
                                onClick={handleDelete}
                                disabled={deleting}
                            >
                                {deleting ? 'Deleting...' : 'Delete Object'}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>
        </main>
    );
}
