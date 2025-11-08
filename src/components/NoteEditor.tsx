import { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Trash2, Share2, Palette, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Note, NoteColor } from '@/types/note';
import { ColorPicker } from './ColorPicker';
import { updateNote, deleteNote } from '@/utils/noteStorage';
import { detectPhoneNumbers } from '@/utils/phoneDetector';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { NOTE_COLORS } from '@/types/note';

interface NoteEditorProps {
  note: Note;
  onBack: () => void;
  onUpdate: () => void;
}

export const NoteEditor = ({ note, onBack, onUpdate }: NoteEditorProps) => {
  const [title, setTitle] = useState(note.title);
  const [content, setContent] = useState(note.content);
  const [color, setColor] = useState<NoteColor>(note.color);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout>();
  const contentPreviewRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const colorClass = NOTE_COLORS.find(c => c.value === color)?.class || 'bg-card';

  // Auto-save after user stops typing
  useEffect(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      const updatedNote: Note = {
        ...note,
        title,
        content,
        color,
        updatedAt: Date.now(),
      };
      updateNote(updatedNote);
      onUpdate();
    }, 500);

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [title, content, color]);

  const handleDelete = () => {
    if (confirm('Delete this note?')) {
      deleteNote(note.id);
      toast.success('Note deleted');
      onBack();
    }
  };

  const handleShare = async () => {
    const shareText = `${title}\n\n${content}`;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: title || 'Note',
          text: shareText,
        });
      } catch (error) {
        if ((error as Error).name !== 'AbortError') {
          fallbackShare(shareText);
        }
      }
    } else {
      fallbackShare(shareText);
    }
  };

  const fallbackShare = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Note copied to clipboard');
  };

  // Render content preview with phone number detection and search highlighting
  useEffect(() => {
    if (contentPreviewRef.current) {
      let htmlContent = detectPhoneNumbers(content.replace(/\n/g, '<br>'));
      
      // Add search highlighting
      if (searchQuery.trim()) {
        const regex = new RegExp(`(${searchQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
        htmlContent = htmlContent.replace(regex, '<mark class="bg-yellow-300 dark:bg-yellow-600">$1</mark>');
      }
      
      contentPreviewRef.current.innerHTML = htmlContent;
    }
  }, [content, searchQuery]);

  // Ensure tel: links work on native (Capacitor) by using AppLauncher
  useEffect(() => {
    const el = contentPreviewRef.current;
    if (!el) return;
    const handler = async (event: Event) => {
      const e = event as MouseEvent;
      const target = (e.target as HTMLElement) || null;
      const anchor = target?.closest('a') as HTMLAnchorElement | null;
      if (!anchor) return;
      const href = anchor.getAttribute('href') || '';
      if (!href.startsWith('tel:')) return;
      e.preventDefault();
      try {
        const { Capacitor } = await import('@capacitor/core');
        if (Capacitor.isNativePlatform()) {
          const { AppLauncher } = await import('@capacitor/app-launcher');
          await AppLauncher.openUrl({ url: href });
          return;
        }
      } catch (_) {}
      // Web fallback
      window.location.href = href;
    };
    el.addEventListener('click', handler, { passive: false });
    el.addEventListener('touchend', handler as any, { passive: false });
    return () => {
      el.removeEventListener('click', handler as any);
      el.removeEventListener('touchend', handler as any);
    };
  }, []);

  return (
    <div className={cn('min-h-screen flex flex-col transition-colors duration-300', colorClass)}>
      {/* Header */}
      <div className="sticky top-0 bg-background/95 backdrop-blur-sm border-b border-border z-10">
        <div className="flex items-center justify-between p-4 pt-safe">
          <Button
            variant="ghost"
            size="icon"
            onClick={onBack}
            className="transition-transform hover:scale-110 h-12 w-12"
          >
            <ArrowLeft className="h-6 w-6" />
          </Button>
          
          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                setShowSearch(!showSearch);
                setSearchQuery('');
              }}
              className="transition-transform hover:scale-110 h-12 w-12"
            >
              <Search className="h-6 w-6" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowColorPicker(!showColorPicker)}
              className="transition-transform hover:scale-110 h-12 w-12"
            >
              <Palette className="h-6 w-6" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleShare}
              className="transition-transform hover:scale-110 h-12 w-12"
            >
              <Share2 className="h-6 w-6" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleDelete}
              className="text-destructive transition-transform hover:scale-110 h-12 w-12"
            >
              <Trash2 className="h-6 w-6" />
            </Button>
          </div>
        </div>

        {showColorPicker && (
          <div className="p-4 border-t border-border animate-fade-in">
            <ColorPicker selectedColor={color} onColorChange={setColor} />
          </div>
        )}

        {showSearch && (
          <div className="p-4 border-t border-border animate-fade-in">
            <div className="relative max-w-4xl mx-auto">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search in note..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-10"
                autoFocus
              />
              {searchQuery && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8"
                  onClick={() => setSearchQuery('')}
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 p-4 max-w-4xl mx-auto w-full relative">
        <Input
          type="text"
          placeholder="Note title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="mb-4 text-2xl font-bold border-0 focus-visible:ring-0 bg-transparent px-0"
        />
        
        <div className="relative">
          <Textarea
            ref={textareaRef}
            placeholder="Start typing..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onFocus={() => setIsEditing(true)}
            onBlur={() => setIsEditing(false)}
            className={
              cn(
                "min-h-[calc(100vh-250px)] resize-none border-0 focus-visible:ring-0 bg-transparent px-0 text-base leading-relaxed w-full"
              )
            }
          />

          {/* Preview overlay shown when not editing, so links (tap-to-call) work */}
          {content && !isEditing && (
            <div
              ref={contentPreviewRef}
              className="absolute top-0 left-0 right-0 px-0 py-2 text-base leading-relaxed whitespace-pre-wrap break-words"
              style={{ minHeight: 'calc(100vh - 250px)' }}
              onClick={(e) => {
                const el = e.target as HTMLElement;
                if (el && el.tagName.toLowerCase() !== 'a') {
                  textareaRef.current?.focus();
                }
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
};
