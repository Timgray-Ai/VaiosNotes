import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface FloatingActionButtonProps {
  onClick: () => void;
}

export const FloatingActionButton = ({ onClick }: FloatingActionButtonProps) => {
  return (
    <Button
      onClick={onClick}
      size="lg"
      className="fixed bottom-24 right-6 h-14 w-14 rounded-full fab-shadow bg-primary hover:bg-primary/90 
                 transition-transform duration-200 hover:scale-110 active:scale-95 z-50"
    >
      <Plus className="h-6 w-6" />
    </Button>
  );
};
