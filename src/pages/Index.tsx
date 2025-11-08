import { useState, useEffect } from 'react';
import { Settings, FileDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SearchBar } from '@/components/SearchBar';
import { NoteCard } from '@/components/NoteCard';
import { FloatingActionButton } from '@/components/FloatingActionButton';
import { NoteEditor } from '@/components/NoteEditor';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Note } from '@/types/note';
import { getNotes, addNote } from '@/utils/noteStorage';
import { toast } from 'sonner';
import { backupNotesToDocuments } from '@/utils/androidBackup';

const Index = () => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [filteredNotes, setFilteredNotes] = useState<Note[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    loadNotes();
  }, []);

  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredNotes(notes);
    } else {
      const query = searchQuery.toLowerCase();
      const filtered = notes.filter(
        (note) =>
          note.title.toLowerCase().includes(query) ||
          note.content.toLowerCase().includes(query)
      );
      setFilteredNotes(filtered);
    }
  }, [searchQuery, notes]);

  const loadNotes = () => {
    const loadedNotes = getNotes();
    setNotes(loadedNotes);
    setFilteredNotes(loadedNotes);
  };

  const handleCreateNote = () => {
    const newNote: Note = {
      id: Date.now().toString(),
      title: '',
      content: '',
      color: 'default',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    addNote(newNote);
    loadNotes();
    setSelectedNote(newNote);
  };

  const handleNoteClick = (note: Note) => {
    setSelectedNote(note);
  };

  const handleBackFromEditor = () => {
    setSelectedNote(null);
    loadNotes();
  };

  const handleBackup = async () => {
    if (notes.length === 0) {
      toast.error('No notes to backup');
      return;
    }
    try {
      const result = await backupNotesToDocuments(notes);
      if (result.method === 'capacitor' || result.method === 'fs-access') {
        toast.success(`Saved to Documents/VaiosNotes_Backup/${result.filename}`);
      } else {
        toast.message('Backup downloaded', { description: result.filename });
      }
    } catch (_) {
      toast.error('Backup failed');
    }
  };

  
  if (selectedNote) {
    return (
      <NoteEditor
        note={selectedNote}
        onBack={handleBackFromEditor}
        onUpdate={loadNotes}
      />
    );
  }

  if (showSettings) {
    return (
      <div className="min-h-screen bg-background p-8 pb-36">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold">Settings</h1>
            <Button
              variant="ghost"
              onClick={() => setShowSettings(false)}
            >
              Close
            </Button>
          </div>

          <div className="space-y-6">
            <div className="p-6 bg-card rounded-2xl note-card-shadow">
              <h2 className="text-lg font-bold mb-2">About VaiosNotes</h2>
              <p className="text-muted-foreground mb-4">
                A simple, modern and fast note-taking app with Material 3 design.
              </p>
              <p className="text-sm text-muted-foreground mb-2">Version 1.0.0</p>
              <p className="text-sm text-muted-foreground">
                Developed by <span className="font-bold">Vaios Team</span>
              </p>
            </div>

            <div className="p-6 bg-card rounded-2xl note-card-shadow">
              <h2 className="text-lg font-bold mb-4">Theme</h2>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Appearance</span>
                <ThemeToggle />
              </div>
            </div>

            <div className="p-6 bg-card rounded-2xl note-card-shadow">
              <h2 className="text-lg font-bold mb-4">Backup</h2>
              <p className="text-sm text-muted-foreground mb-4">Creates Documents/VaiosNotes_Backup and saves DayMonthYear.pdf.</p>
              <Button onClick={handleBackup} className="w-full" disabled={notes.length === 0}>
                <FileDown className="h-4 w-4 mr-2" />
                Backup
              </Button>
            </div>

          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 bg-background/95 backdrop-blur-sm border-b border-border z-10">
        <div className="p-6 pt-safe">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold">VaiosNotes</h1>
            <div className="flex gap-2">
              <ThemeToggle />
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowSettings(true)}
                className="transition-transform hover:scale-110 h-12 w-12"
              >
                <Settings className="h-6 w-6" />
              </Button>
            </div>
          </div>
          <SearchBar value={searchQuery} onChange={setSearchQuery} />
        </div>
      </div>

      {/* Notes Grid */}
      <div className="p-6 pb-32 pb-safe">
        {filteredNotes.length === 0 ? (
          <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
            <div className="text-6xl mb-4">📝</div>
            <h2 className="text-xl font-bold mb-2">
              {searchQuery ? 'No notes found' : 'Start writing your first note'}
            </h2>
            <p className="text-muted-foreground">
              {searchQuery
                ? 'Try a different search term'
                : 'Tap the + button to create a new note'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-7xl mx-auto cv-auto">
            {filteredNotes.map((note) => (
              <NoteCard
                key={note.id}
                note={note}
                onClick={() => handleNoteClick(note)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Floating Action Button */}
      <FloatingActionButton onClick={handleCreateNote} />
    </div>
  );
};

export default Index;
