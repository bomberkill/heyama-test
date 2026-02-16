'use client';

import { useState, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { createObject } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, UploadCloud, X, FileType, Image as ImageIcon, Film, Music } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export default function CreatePage() {
    const router = useRouter();
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [file, setFile] = useState<File | null>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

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
        if (!title || !description || !file) {
            setError('All fields are required');
            return;
        }

        setLoading(true);
        setError(null);

        try {
            await createObject({ title, description, file });
            router.push('/');
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to create object');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const getMediaIcon = (mimeType: string) => {
        if (mimeType.startsWith('image/')) return <ImageIcon className="w-8 h-8 text-blue-500" />;
        if (mimeType.startsWith('video/')) return <Film className="w-8 h-8 text-purple-500" />;
        if (mimeType.startsWith('audio/')) return <Music className="w-8 h-8 text-green-500" />;
        return <FileType className="w-8 h-8 text-orange-500" />;
    };

    return (
        <main className="min-h-screen p-4 md:p-8 bg-slate-50/50">
            <div className="max-w-5xl mx-auto">
                <Link href="/">
                    <Button variant="ghost" className="mb-6 hover:bg-slate-100">
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Back to Home
                    </Button>
                </Link>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                    {/* Header Section */}
                    <div className="md:col-span-12 mb-2">
                        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Create New Object</h1>
                        <p className="text-slate-500 mt-2">Add a new item to your collection with rich media.</p>
                    </div>

                    {/* Left Column: Details Form */}
                    <div className="md:col-span-7 space-y-6">
                        <Card className="border-slate-200 shadow-sm">
                            <CardHeader>
                                <CardTitle>Object Details</CardTitle>
                                <CardDescription>Basic information about your object</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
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
                                <CardTitle>Media Upload</CardTitle>
                                <CardDescription>Add an image, video, or document</CardDescription>
                            </CardHeader>
                            <CardContent className="flex-1 flex flex-col">
                                {!file ? (
                                    <div
                                        onClick={() => fileInputRef.current?.click()}
                                        onDragOver={handleDragOver}
                                        onDragLeave={handleDragLeave}
                                        onDrop={handleDrop}
                                        className={cn(
                                            "flex-1 border-2 border-dashed rounded-xl flex flex-col items-center justify-center p-8 transition-all cursor-pointer min-h-[300px]",
                                            isDragging
                                                ? "border-primary bg-primary/5 ring-4 ring-primary/10"
                                                : "border-slate-200 hover:border-primary/50 hover:bg-slate-50"
                                        )}
                                    >
                                        <div className="p-4 bg-slate-100 rounded-full mb-4 group-hover:bg-white transition-colors">
                                            <UploadCloud className="w-8 h-8 text-slate-400 group-hover:text-primary" />
                                        </div>
                                        <h3 className="font-semibold text-slate-900 mb-1">Click or drag file here</h3>
                                        <p className="text-sm text-slate-500 text-center max-w-xs">
                                            Supports JPG, PNG, MP4, MP3, PDF (Max 10MB)
                                        </p>
                                        <input
                                            ref={fileInputRef}
                                            type="file"
                                            className="hidden"
                                            onChange={handleFileChange}
                                            accept="image/*,video/*,audio/*,.pdf,.doc,.docx"
                                        />
                                    </div>
                                ) : (
                                    <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-50 flex-1 min-h-[300px] flex flex-col">
                                        <Button
                                            variant="secondary"
                                            size="icon"
                                            className="absolute top-2 right-2 z-10 h-8 w-8 rounded-full bg-white/80 hover:bg-white backdrop-blur-sm shadow-sm"
                                            onClick={removeFile}
                                        >
                                            <X className="w-4 h-4 text-slate-600" />
                                        </Button>

                                        <div className="flex-1 flex items-center justify-center bg-slate-100 relative">
                                            {preview ? (
                                                file.type.startsWith('video/') ? (
                                                    <video src={preview} controls className="w-full h-full max-h-[300px] object-contain" />
                                                ) : (
                                                    <img src={preview} alt="Preview" className="w-full h-full max-h-[300px] object-contain" />
                                                )
                                            ) : (
                                                <div className="flex flex-col items-center justify-center p-8">
                                                    {getMediaIcon(file.type)}
                                                    <p className="mt-4 font-medium text-slate-900">{file.name}</p>
                                                    <p className="text-sm text-slate-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                                                </div>
                                            )}
                                        </div>
                                        <div className="p-3 bg-white border-t border-slate-100">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2 bg-slate-100 rounded-lg">
                                                    {getMediaIcon(file.type)}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-medium text-slate-900 truncate">{file.name}</p>
                                                    <p className="text-xs text-slate-500 uppercase">{file.type.split('/')[1] || 'FILE'}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {error && (
                                    <div className="mt-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">
                                        {error}
                                    </div>
                                )}

                                <Button
                                    onClick={handleSubmit}
                                    className="w-full mt-6"
                                    size="lg"
                                    disabled={loading || !file}
                                >
                                    {loading ? 'Uploading...' : 'Create Object'}
                                </Button>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </main>
    );
}
