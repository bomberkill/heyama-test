'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getObjects, type ObjectDto } from '@/lib/api';
import { getSocket } from '@/lib/socket';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PlusCircle, Search, Image as ImageIcon, Film, Music, FileText, Grid } from 'lucide-react';
import MediaViewer from '@/components/MediaViewer';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export default function HomePage() {
  const [objects, setObjects] = useState<ObjectDto[]>([]);
  const [allObjects, setAllObjects] = useState<ObjectDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 12;

  useEffect(() => {
    fetchObjects();

    const socket = getSocket();

    socket.on('object:created', ({ object }: { object: ObjectDto }) => {
      setAllObjects((prev) => [object, ...prev]);
      // Update objects if it matches current filter
      if (filterType === 'all' || object.mediaType === filterType) {
        setObjects((prev) => [object, ...prev]);
      }
      setTotal((prev) => prev + 1);
    });

    socket.on('object:updated', ({ object }: { object: ObjectDto }) => {
      setAllObjects((prev) => prev.map((obj) => (obj._id === object._id ? object : obj)));
      setObjects((prev) => prev.map((obj) => (obj._id === object._id ? object : obj)));
    });

    socket.on('object:deleted', ({ objectId }: { objectId: string }) => {
      setAllObjects((prev) => prev.filter((obj) => obj._id !== objectId));
      setObjects((prev) => prev.filter((obj) => obj._id !== objectId));
      setTotal((prev) => prev - 1);
    });

    return () => {
      socket.off('object:created');
      socket.off('object:updated');
      socket.off('object:deleted');
    };
  }, []); // eslint-disable-line

  // Client-side search and filtering
  useEffect(() => {
    const timer = setTimeout(() => {
      let filtered = allObjects;

      // 1. Filter by Search Query
      if (searchQuery.trim()) {
        filtered = filtered.filter(
          (obj) =>
            obj.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            obj.description.toLowerCase().includes(searchQuery.toLowerCase())
        );
      }

      // 2. Filter by Type
      if (filterType !== 'all') {
        filtered = filtered.filter((obj) => obj.mediaType === filterType);
      }

      setObjects(filtered);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery, filterType, allObjects]);

  async function fetchObjects() {
    try {
      const data = await getObjects(undefined, page, limit);
      setAllObjects(data.objects);
      setObjects(data.objects);
      setTotal(data.total);
      setError(null);
    } catch (err: any) {
      console.error('Failed to fetch objects:', err);
      if (err.code === 'ERR_NETWORK' || err.message?.includes('Network Error')) {
        setError('Unable to connect to server. Please check if the API is running.');
      } else if (err.response?.status === 404) {
        setError('API endpoint not found.');
      } else {
        setError('Failed to load objects.');
      }
    } finally {
      setLoading(false);
    }
  }

  const filters = [
    { id: 'all', label: 'All', icon: Grid },
    { id: 'image', label: 'Images', icon: ImageIcon },
    { id: 'video', label: 'Videos', icon: Film },
    { id: 'audio', label: 'Audio', icon: Music },
    { id: 'document', label: 'Docs', icon: FileText },
  ];

  if (loading) {
    return (
      <main className="min-h-screen p-4 md:p-8 bg-slate-50/50">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div className="space-y-2">
              <Skeleton className="h-10 w-64" />
              <Skeleton className="h-4 w-96" />
            </div>
            <Skeleton className="h-10 w-32" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-[350px] rounded-xl" />
            ))}
          </div>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 p-8">
        <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8 text-center border border-red-100">
          <div className="mb-4 bg-red-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto">
            <span className="text-2xl">⚠️</span>
          </div>
          <h2 className="text-xl font-bold text-slate-900 mb-2">Connection Error</h2>
          <p className="text-slate-500 mb-6">{error}</p>
          <Button onClick={() => window.location.reload()} variant="destructive" className="w-full">
            Retry Connection
          </Button>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen p-4 md:p-8 bg-slate-50/50">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Gallery
            </h1>
            <p className="text-slate-500 mt-1">
              Manage your collection of {total} objects
            </p>
          </div>
          <Link href="/create">
            <Button size="lg" className="shadow-sm">
              <PlusCircle className="w-5 h-5 mr-2" />
              Create Object
            </Button>
          </Link>
        </div>

        {/* Filters & Search */}
        <div className="sticky top-0 z-10 bg-slate-50/95 backdrop-blur-sm py-4 -mx-4 px-4 md:-mx-8 md:px-8 border-b border-slate-200/50 mb-8 transition-all">
          <div className="flex flex-col md:flex-row gap-4 justify-between">
            {/* Search */}
            <div className="relative w-full md:max-w-sm">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
              <Input
                type="text"
                placeholder="Search objects..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 bg-white shadow-sm border-slate-200 focus:bg-white transition-all"
              />
            </div>

            {/* Filter Tabs */}
            <div className="flex gap-1 overflow-x-auto pb-2 md:pb-0 no-scrollbar">
              {filters.map((f) => {
                const Icon = f.icon;
                const isActive = filterType === f.id;
                return (
                  <button
                    key={f.id}
                    onClick={() => setFilterType(f.id)}
                    className={cn(
                      "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap border",
                      isActive
                        ? "bg-slate-900 text-white border-slate-900 shadow-md transform scale-105"
                        : "bg-white text-slate-600 border-slate-200 hover:bg-slate-100 hover:border-slate-300"
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    {f.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Content Grid */}
        {objects.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="bg-slate-100 p-6 rounded-full mb-6">
              <Search className="w-12 h-12 text-slate-300" />
            </div>
            <h3 className="text-xl font-semibold text-slate-900 mb-2">
              {searchQuery || filterType !== 'all' ? 'No matching objects found' : 'Your gallery is empty'}
            </h3>
            <p className="text-slate-500 max-w-sm mb-8">
              {searchQuery || filterType !== 'all'
                ? 'Try adjusting your search or filters to find what you looking for.'
                : 'Upload your first image, video, or document to get started.'}
            </p>
            {(searchQuery || filterType !== 'all') && (
              <Button
                variant="outline"
                onClick={() => { setSearchQuery(''); setFilterType('all'); }}
              >
                Clear all filters
              </Button>
            )}
            {!searchQuery && filterType === 'all' && (
              <Link href="/create">
                <Button>Create your first object</Button>
              </Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pb-12">
            {objects.map((object) => (
              <Link key={object._id} href={`/objects/${object._id}`} className="group block h-full relative hover:z-10">
                <Card className="overflow-hidden hover:shadow-xl transition-all duration-300 border-slate-200 h-full flex flex-col group-hover:-translate-y-1">
                  <div className="relative w-full aspect-[4/3] bg-slate-100 overflow-hidden">
                    <MediaViewer
                      mediaUrl={object.mediaUrl}
                      mediaType={object.mediaType}
                      mimeType={object.mimeType}
                      alt={object.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    {/* Overlay Gradient */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />


                  </div>

                  <CardHeader className="p-4 pb-2">
                    <div className="flex justify-between items-start gap-2">
                      <CardTitle className="text-base font-semibold text-slate-900 line-clamp-1 group-hover:text-primary transition-colors">
                        {object.title}
                      </CardTitle>
                    </div>
                  </CardHeader>

                  <CardContent className="p-4 pt-0 mt-auto">
                    <p className="text-sm text-slate-500 line-clamp-2 mb-3 h-10">
                      {object.description}
                    </p>
                    <div className="flex items-center justify-between text-xs text-slate-400 border-t border-slate-100 pt-3">
                      <span>{new Date(object.createdAt).toLocaleDateString()}</span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
