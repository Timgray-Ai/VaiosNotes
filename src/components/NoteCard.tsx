import { Note } from '@/types/note';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { NOTE_COLORS } from '@/types/note';

interface NoteCardProps {
  note: Note;
  onClick: () => void;
}

export const NoteCard = ({ note, onClick }: NoteCardProps) => {
  const colorClass = NOTE_COLORS.find(c => c.value === note.color)?.class || 'bg-card';
  
  const getPreview = () => {
    const lines = note.content.split('\n');
    return lines[0] || 'No content';
  };

  return (
    <Card
      className={cn(
        'p-4 cursor-pointer transition-all duration-200 note-card-shadow hover:note-card-shadow-hover',
        'hover:scale-[1.02] active:scale-[0.98]',
        colorClass
      )}
      onClick={onClick}
    >
      <h3 className="font-bold text-lg mb-2 text-foreground line-clamp-1">
        {note.title || 'Untitled Note'}
      </h3>
      <p className="text-sm text-muted-foreground line-clamp-2">
        {getPreview()}
      </p>
      <div className="mt-2 text-xs text-muted-foreground">
        {new Date(note.updatedAt).toLocaleDateString()}
      </div>
    </Card>
  );
};
