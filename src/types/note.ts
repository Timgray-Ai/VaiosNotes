export type NoteColor = 'default' | 'red' | 'orange' | 'yellow' | 'green' | 'blue' | 'purple';

export interface Note {
  id: string;
  title: string;
  content: string;
  color: NoteColor;
  createdAt: number;
  updatedAt: number;
}

export const NOTE_COLORS: { value: NoteColor; label: string; class: string }[] = [
  { value: 'default', label: 'Default', class: 'bg-card' },
  { value: 'red', label: 'Red', class: 'bg-[hsl(var(--note-red))]' },
  { value: 'orange', label: 'Orange', class: 'bg-[hsl(var(--note-orange))]' },
  { value: 'yellow', label: 'Yellow', class: 'bg-[hsl(var(--note-yellow))]' },
  { value: 'green', label: 'Green', class: 'bg-[hsl(var(--note-green))]' },
  { value: 'blue', label: 'Blue', class: 'bg-[hsl(var(--note-blue))]' },
  { value: 'purple', label: 'Purple', class: 'bg-[hsl(var(--note-purple))]' },
];
