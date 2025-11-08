import { NoteColor, NOTE_COLORS } from '@/types/note';
import { cn } from '@/lib/utils';

interface ColorPickerProps {
  selectedColor: NoteColor;
  onColorChange: (color: NoteColor) => void;
}

export const ColorPicker = ({ selectedColor, onColorChange }: ColorPickerProps) => {
  return (
    <div className="flex gap-2 flex-wrap">
      {NOTE_COLORS.map((color) => (
        <button
          key={color.value}
          onClick={() => onColorChange(color.value)}
          className={cn(
            'w-10 h-10 rounded-full transition-all duration-200',
            color.class,
            'border-2',
            selectedColor === color.value 
              ? 'border-primary scale-110' 
              : 'border-border hover:scale-105'
          )}
          aria-label={`Select ${color.label} color`}
        />
      ))}
    </div>
  );
};
