'use client';

import { use, useEffect, useState, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { getObject, updateObject, type ObjectDto } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, UploadCloud, X, FileType, Image as ImageIcon, Film, Music, RotateCcw } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import MediaViewer from '@/components/MediaViewer';

export default function EditPage({ params }: { params: Promise<{ id: string }> }) {
    const router = useRouter();
    const { id } = use(params);
    const [object, setObject] = useState<ObjectDto | null>(null);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');

    // File upload state for REPLACING media
    const [file, setFile] = useState<File | null>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function fetchObject() {
            try {
                const data = await getObject(id);
                setObject(data);
                setTitle(data.title);
                setDescription(data.description);
            } catch (err) {
                setError('Failed to load object');
                console.error(err);
            } finally {
                setLoading(false);
            }
        }

        fetchObject();
    }, [id]);

    const handleFile = (selectedFile: File) => {
        setFile(selectedFile);
        // Create preview for images and videos
        if (selectedFile.type.startsWith('image/') || selectedFile.type.startsWith('video/')) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreview(reader.result as string);
            };
            reader.readAsDataURL(selectedFile);
        } else {
            setPreview(null);
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) handleFile(selectedFile);
    };

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
    }, []);

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        const droppedFile = e.dataTransfer.files[0];
        if (droppedFile) handleFile(droppedFile);
    }, []);

    const removeFile = () => {
        setFile(null);
        setPreview(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!title || !description) {
            setError('Title and description are required');
            return;
        }

        setSubmitting(true);
        setError(null);

        try {
            // Only send file if one was selected
            await updateObject(id, { title, description, file: file || undefined });
            router.push(`/objects/${id}`);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to update object');
            console.error(err);
        } finally {
            setSubmitting(false);
        }
    };

    const getMediaIcon = (mimeType: string) => {
        if (mimeType.startsWith('image/')) return <ImageIcon className="w-8 h-8 text-blue-500" />;
        if (mimeType.startsWith('video/')) return <Film className="w-8 h-8 text-purple-500" />;
        if (mimeType.startsWith('audio/')) return <Music className="w-8 h-8 text-green-500" />;
        return <FileType className="w-8 h-8 text-orange-500" />;
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <p className="text-lg text-slate-500">Loading object...</p>
            </div>
        );
    }

    if (error && !object) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="text-center">
                    <p className="text-lg text-red-500 mb-4">{error}</p>
                    <Link href="/">
                        <Button variant="outline">Back to Home</Button>
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <main className="min-h-screen p-4 md:p-8 bg-slate-50/50">
            <div className="max-w-5xl mx-auto">
                <Link href={object ? `/objects/${object._id}` : "/"}>
                    <Button variant="ghost" className="mb-6 hover:bg-slate-100">
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Back to Object
                    </Button>
                </Link>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                    {/* Header Section */}
                    <div className="md:col-span-12 mb-2">
                        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Edit Object</h1>
                        <p className="text-slate-500 mt-2">Update details or replace current media content.</p>
                    </div>

                    {/* Left Column: Details Form */}
                    <div className="md:col-span-7 space-y-6">
                        <Card className="border-slate-200 shadow-sm">
                            <CardHeader>
                                <CardTitle>Object Details</CardTitle>
                                <CardDescription>Update basic information</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {error && (
                                    <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">
                                        {error}
                                    </div>
                                )}

                                <div className="space-y-2">
                                    <Label htmlFor="title">Title</Label>
                                    <Input
                                        id="title"
                                        placeholder="e.g., Project Alpha Design"
                                        value={title}
                                        onChange={(e) => setTitle(e.target.value)}
                                        className="bg-slate-50 border-slate-200 focus:bg-white transition-colors"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="description">Description</Label>
                                    <textarea
                                        id="description"
                                        placeholder="Describe your object in detail..."
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value)}
                                        className="w-full min-h-[150px] px-3 py-2 text-sm rounded-md border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-950 focus:border-transparent transition-colors resize-none"
                                    />
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right Column: Media Upload */}
                    <div className="md:col-span-5 space-y-6">
                        <Card className="border-slate-200 shadow-sm h-full flex flex-col">
                            <CardHeader>
                                <CardTitle>Media Content</CardTitle>
                                <CardDescription>
                                    Current media will be kept unless you upload a new one.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="flex-1 flex flex-col">
                                {!file ? (
                                    // Show Current Media or Upload Zone
                                    <div className="flex-1 flex flex-col gap-4">
                                        {object && (
                                            <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-50 aspect-video flex items-center justify-center">
                                                <div className="absolute top-2 right-2 z-10 bg-black/60 text-white text-xs px-2 py-1 rounded backdrop-blur-sm">
                                                    Current Media
                                                </div>
                                                <MediaViewer
                                                    mediaUrl={object.mediaUrl}
                                                    mediaType={object.mediaType}
                                                    mimeType={object.mimeType}
                                                    alt={object.title}
                                                    className="w-full h-full object-contain"
                                                />
                                            </div>
                                        )}

                                        <div
                                            onClick={() => fileInputRef.current?.click()}
                                            onDragOver={handleDragOver}
                                            onDragLeave={handleDragLeave}
                                            onDrop={handleDrop}
                                            className={cn(
                                                "border-2 border-dashed rounded-xl flex flex-col items-center justify-center p-6 transition-all cursor-pointer flex-1 min-h-[150px]",
                                                isDragging
                                                    ? "border-primary bg-primary/5 ring-4 ring-primary/10"
                                                    : "border-slate-200 hover:border-primary/50 hover:bg-slate-50"
                                            )}
                                        >
                                            <div className="p-3 bg-slate-100 rounded-full mb-3 group-hover:bg-white transition-colors">
                                                <UploadCloud className="w-6 h-6 text-slate-400 group-hover:text-primary" />
                                            </div>
                                            <h3 className="font-semibold text-slate-900 mb-1">Replace Media</h3>
                                            <p className="text-sm text-slate-500 text-center max-w-xs">
                                                Click or drag new file here to replace current media
                                            </p>
                                            <input
                                                ref={fileInputRef}
                                                type="file"
                                                className="hidden"
                                                onChange={handleFileChange}
                                                accept="image/*,video/*,audio/*,.pdf,.doc,.docx"
                                            />
                                        </div>
                                    </div>
                                ) : (
                                    // Show New File Preview
                                    <div className="relative rounded-xl overflow-hidden border-2 border-primary/20 bg-primary/5 flex-1 min-h-[300px] flex flex-col">
                                        <div className="absolute top-2 left-2 z-10 bg-primary text-primary-foreground text-xs px-2 py-1 rounded shadow-sm font-medium">
                                            NEW MEDIA SELECTED
                                        </div>
                                        <Button
                                            variant="secondary"
                                            size="sm"
                                            className="absolute top-2 right-2 z-10 h-8 px-3 rounded-full bg-white/80 hover:bg-white backdrop-blur-sm shadow-sm text-xs"
                                            onClick={removeFile}
                                        >
                                            <RotateCcw className="w-3 h-3 mr-1.5" />
                                            Revert to Original
                                        </Button>

                                        <div className="flex-1 flex items-center justify-center relative p-4">
                                            {preview ? (
                                                file.type.startsWith('video/') ? (
                                                    <video src={preview} controls className="w-full h-full max-h-[300px] object-contain rounded-lg" />
                                                ) : (
                                                    <img src={preview} alt="Preview" className="w-full h-full max-h-[300px] object-contain rounded-lg" />
                                                )
                                            ) : (
                                                <div className="flex flex-col items-center justify-center p-8">
                                                    {getMediaIcon(file.type)}
                                                    <p className="mt-4 font-medium text-slate-900">{file.name}</p>
                                                    <p className="text-sm text-slate-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                                                </div>
                                            )}
                                        </div>
                                        <div className="p-3 bg-white border-t border-slate-100/50">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2 bg-slate-100 rounded-lg">
                                                    {getMediaIcon(file.type)}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-medium text-slate-900 truncate">{file.name}</p>
                                                    <p className="text-xs text-slate-500 uppercase">Replacing Current Media</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <Button
                                    onClick={handleSubmit}
                                    className="w-full mt-6"
                                    size="lg"
                                    disabled={submitting || !title || !description}
                                >
                                    {submitting ? 'Saving Changes...' : 'Save Changes'}
                                </Button>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </main>
    );
}
