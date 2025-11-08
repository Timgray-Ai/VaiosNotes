# VaiosNotes - AI Development Prompt & Specification

## Role & Context

You are an AI assistant helping to develop, maintain, and extend **VaiosNotes**, a modern cross-platform note-taking application. This document provides complete context about the application architecture, patterns, constraints, and requirements.

## Application Overview

**VaiosNotes** is a Material 3-designed note-taking app built with React, TypeScript, and Capacitor. It runs on web browsers and Android devices, providing a clean, fast note-taking experience with features like auto-save, color-coded notes, phone number detection, and PDF backup.

### Core Identity
- **Name**: VaiosNotes
- **Version**: 1.0.0
- **Platform**: Web + Android (via Capacitor)
- **Design System**: Material 3 (Light & Dark themes)
- **Storage**: Browser localStorage (web) / Native storage (mobile)
- **Developer**: Vaios Team

---

## Technical Stack & Constraints

### Required Technologies
```typescript
// Core Framework
React: 18.3.1
TypeScript: 5.8.3
Vite: 5.4.19
React Router DOM: 6.30.1

// Styling
Tailwind CSS: 3.4.17
shadcn/ui (Radix UI primitives)

// Mobile
Capacitor: 7.4.4
@capacitor/android: 7.4.4
@capacitor/filesystem: 7.1.4
@capacitor/share: 7.0.2
@capacitor/app-launcher: 7.0.2

// Utilities
jsPDF: 3.0.3 (PDF generation)
date-fns: 3.6.0 (Date handling)
lucide-react: 0.462.0 (Icons)
sonner: 1.7.4 (Toast notifications)
next-themes: 0.3.0 (Theme management)
zod: 3.25.76 (Validation)
```

### Development Rules
1. **TypeScript**: All code must be fully typed. No `any` types without justification.
2. **React Patterns**: Use functional components and React Hooks only.
3. **File Structure**: Follow the existing project structure strictly.
4. **Styling**: Use Tailwind CSS utility classes. No inline styles except for dynamic values.
5. **Material 3**: All design decisions must follow Material 3 design principles.
6. **Mobile First**: Design for mobile, enhance for desktop.
7. **Accessibility**: Include ARIA labels, keyboard navigation, and proper semantic HTML.

---

## Project Structure

```
src/
├── components/
│   ├── ui/                    # shadcn/ui components (DO NOT MODIFY)
│   ├── ColorPicker.tsx        # Color selection component
│   ├── FloatingActionButton.tsx
│   ├── NoteCard.tsx
│   ├── NoteEditor.tsx
│   ├── SearchBar.tsx
│   └── ThemeToggle.tsx
├── hooks/
│   ├── use-mobile.tsx
│   └── use-toast.ts
├── lib/
│   └── utils.ts               # cn() utility for class merging
├── pages/
│   ├── Index.tsx              # Main notes list page
│   └── NotFound.tsx
├── types/
│   └── note.ts                # Type definitions
├── utils/
│   ├── androidBackup.ts       # Backup functionality
│   ├── noteStorage.ts         # localStorage operations
│   ├── pdfExport.ts           # PDF generation
│   └── phoneDetector.ts       # Phone number detection
├── App.tsx                    # Root component
├── main.tsx                   # Entry point
└── index.css                  # Global styles & Material 3 theme
```

### File Naming Conventions
- Components: PascalCase (e.g., `NoteCard.tsx`)
- Utilities: camelCase (e.g., `noteStorage.ts`)
- Types: camelCase (e.g., `note.ts`)
- Hooks: camelCase with `use` prefix (e.g., `use-mobile.tsx`)

---

## Data Models

### Note Interface
```typescript
export type NoteColor = 'default' | 'red' | 'orange' | 'yellow' | 'green' | 'blue' | 'purple';

export interface Note {
  id: string;           // Unique identifier (timestamp-based: Date.now().toString())
  title: string;        // Note title (can be empty)
  content: string;      // Note body content (can be empty)
  color: NoteColor;     // Color theme
  createdAt: number;    // Creation timestamp (Unix milliseconds)
  updatedAt: number;    // Last update timestamp (Unix milliseconds)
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
```

### Storage Key
```typescript
const STORAGE_KEY = 'vaiosnotes_data';
```

---

## Core Functionality Specifications

### 1. Note Storage (src/utils/noteStorage.ts)

#### Required Functions
```typescript
// Get all notes from localStorage
export const getNotes = (): Note[] => {
  // Implementation must:
  // 1. Retrieve data from localStorage using STORAGE_KEY
  // 2. Parse JSON
  // 3. Return empty array on error
  // 4. Log errors to console
};

// Save all notes to localStorage
export const saveNotes = (notes: Note[]): void => {
  // Implementation must:
  // 1. Stringify notes array
  // 2. Save to localStorage using STORAGE_KEY
  // 3. Handle errors gracefully
  // 4. Log errors to console
};

// Add new note (prepends to array)
export const addNote = (note: Note): void => {
  // Implementation must:
  // 1. Get existing notes
  // 2. Prepend new note (unshift)
  // 3. Save notes
};

// Update existing note by ID
export const updateNote = (updatedNote: Note): void => {
  // Implementation must:
  // 1. Get existing notes
  // 2. Find note by ID
  // 3. Replace note if found
  // 4. Save notes
};

// Delete note by ID
export const deleteNote = (id: string): void => {
  // Implementation must:
  // 1. Get existing notes
  // 2. Filter out note with matching ID
  // 3. Save notes
};
```

#### Storage Rules
- Always use try-catch blocks
- Return empty array on load failure
- Log errors but don't throw
- localStorage key: `'vaiosnotes_data'`

### 2. Note Editor (src/components/NoteEditor.tsx)

#### Required Props
```typescript
interface NoteEditorProps {
  note: Note;
  onBack: () => void;      // Called when user navigates back
  onUpdate: () => void;    // Called after note is updated
}
```

#### Required Features
1. **Auto-save**: Save 500ms after user stops typing (debounce)
2. **Title Input**: Large, bold, borderless input field
3. **Content Textarea**: Full-height, borderless textarea
4. **Color Picker**: Toggleable panel with 7 color options
5. **In-Note Search**: Toggleable search with highlighting
6. **Phone Detection**: Automatically detect and link phone numbers
7. **Share**: Native share API or clipboard fallback
8. **Delete**: Confirmation dialog before deletion
9. **Preview Mode**: Show rendered content when not editing (for clickable links)

#### Auto-save Implementation
```typescript
// Must use useEffect with debounce
useEffect(() => {
  const timeout = setTimeout(() => {
    updateNote({ ...note, title, content, color, updatedAt: Date.now() });
    onUpdate();
  }, 500);
  return () => clearTimeout(timeout);
}, [title, content, color]);
```

#### Phone Detection
- Use `detectPhoneNumbers()` from `src/utils/phoneDetector.ts`
- Render phone numbers as `<a href="tel:...">` links
- Use Capacitor AppLauncher on native platforms
- Fallback to `window.location.href` on web

### 3. Note Display (src/components/NoteCard.tsx)

#### Required Props
```typescript
interface NoteCardProps {
  note: Note;
  onClick: () => void;
}
```

#### Display Rules
- Show first line of content or "No content"
- Show "Untitled Note" if title is empty
- Show formatted date (last updated)
- Apply color-coded background
- Hover effect: scale to 1.02x
- Active effect: scale to 0.98x

### 4. Search Functionality

#### Global Search (Index Page)
- Real-time filtering as user types
- Case-insensitive search
- Search both title and content
- Show "No notes found" when empty

#### In-Note Search (NoteEditor)
- Highlight matching text with yellow background
- Toggleable via search button
- Auto-focus input when opened
- Clear button (X) to reset

### 5. Color Themes

#### Color Picker (src/components/ColorPicker.tsx)
```typescript
interface ColorPickerProps {
  selectedColor: NoteColor;
  onColorChange: (color: NoteColor) => void;
}
```

#### Implementation Rules
- Circular color swatches (40x40px)
- Selected color: border-primary, scale-110
- Unselected: border-border, hover:scale-105
- Smooth transitions (200ms)
- ARIA labels for accessibility

### 6. Theme System (Light/Dark Mode)

#### ThemeToggle Component
```typescript
// Must:
// 1. Read from localStorage on mount
// 2. Detect system preference if no saved theme
// 3. Toggle 'dark' class on document.documentElement
// 4. Save preference to localStorage
// 5. Show Moon icon in light mode, Sun icon in dark mode
```

#### CSS Variables (Material 3)
```css
:root {
  --background: 210 20% 98%;
  --foreground: 220 20% 10%;
  --card: 0 0% 100%;
  --primary: 200 95% 45%;
  /* ... more variables */
}

.dark {
  --background: 220 20% 8%;
  --foreground: 210 20% 95%;
  --card: 220 20% 12%;
  --primary: 200 85% 55%;
  /* ... more variables */
}
```

### 7. Backup & PDF Export

#### Backup Function (src/utils/androidBackup.ts)
```typescript
export const backupNotesToDocuments = async (
  notes: Note[]
): Promise<{ method: string; filename: string; path?: string }>
```

#### Backup Methods (Priority Order)
1. **File System Access API**: `window.showSaveFilePicker()` (Chrome/Edge)
2. **Capacitor Share**: Native share sheet (Android/iOS)
3. **Capacitor Filesystem**: Save to `Documents/VaiosNotes_Backup/` (Android)
4. **Directory Picker**: `window.showDirectoryPicker()` (Chrome)
5. **Download Fallback**: Standard browser download

#### PDF Generation (src/utils/pdfExport.ts)
```typescript
export const generateBackupPdfBlob = async (notes: Note[]): Promise<Blob>
```

#### PDF Requirements
- Format: A4 portrait
- Font: Roboto (Regular & Bold) with Unicode support
- Structure:
  - Cover page: Title, date (UTC), note count
  - Each note: Title, metadata (created/updated), content
  - Page numbers in footer
- Filename: `VaiosNotes-backup-YYYY-MM-DD.pdf`

### 8. Phone Number Detection (src/utils/phoneDetector.ts)

#### Function
```typescript
export const detectPhoneNumbers = (text: string): string => {
  // Regex: /(\+?\d{1,4}[\s-]?)?(\(?\d{1,4}\)?[\s-]?)?[\d\s-]{7,}/g
  // Minimum length: 7 digits
  // Returns HTML string with tel: links
};
```

#### Implementation Rules
- Detect international phone formats
- Convert to `<a href="tel:...">` links
- Preserve original formatting in display
- Minimum 7 digits required

---

## UI Component Specifications

### Main Screen (src/pages/Index.tsx)

#### Layout Structure
```
┌─────────────────────────────────────┐
│ Header (Sticky)                     │
│  - Title: "VaiosNotes"              │
│  - Theme Toggle                     │
│  - Settings Button                  │
│  - Search Bar (rounded, full-width) │
├─────────────────────────────────────┤
│ Notes Grid (Responsive)             │
│  - Mobile: 1 column                 │
│  - Tablet: 2 columns                │
│  - Desktop: 3 columns               │
│  - Empty state when no notes        │
├─────────────────────────────────────┤
│ Floating Action Button (Fixed)      │
│  - Bottom-right, circular           │
│  - Plus icon                        │
└─────────────────────────────────────┘
```

#### State Management
```typescript
const [notes, setNotes] = useState<Note[]>([]);
const [filteredNotes, setFilteredNotes] = useState<Note[]>([]);
const [searchQuery, setSearchQuery] = useState('');
const [selectedNote, setSelectedNote] = useState<Note | null>(null);
const [showSettings, setShowSettings] = useState(false);
```

#### Key Functions
- `loadNotes()`: Load from localStorage
- `handleCreateNote()`: Create new note and open editor
- `handleNoteClick()`: Open note in editor
- `handleBackFromEditor()`: Return to list, reload notes
- `handleBackup()`: Export all notes to PDF

### Note Editor Screen

#### Layout Structure
```
┌─────────────────────────────────────┐
│ Header (Sticky)                     │
│  - Back Button                      │
│  - Search Toggle                    │
│  - Color Picker Toggle              │
│  - Share Button                     │
│  - Delete Button                    │
│  - [Optional] Color Picker Panel    │
│  - [Optional] Search Panel          │
├─────────────────────────────────────┤
│ Content Area (Max-width: 4xl)       │
│  - Title Input (large, bold)        │
│  - Content Textarea (full-height)   │
│  - Preview Overlay (when not editing)│
└─────────────────────────────────────┘
```

#### Editor Background
- Background color changes based on note color
- Uses `NOTE_COLORS` class mapping
- Smooth transitions

### Settings Screen

#### Layout Structure
```
┌─────────────────────────────────────┐
│ Header                              │
│  - Title: "Settings"                │
│  - Close Button                     │
├─────────────────────────────────────┤
│ About Card                          │
│  - App name, version, description   │
│  - Developer info                   │
├─────────────────────────────────────┤
│ Theme Card                          │
│  - Theme Toggle                     │
├─────────────────────────────────────┤
│ Backup Card                         │
│  - Backup button                    │
│  - Description                      │
└─────────────────────────────────────┘
```

---

## Styling Rules & Design System

### Material 3 Design Principles
1. **Elevation**: Use subtle shadows (0 1px 3px rgba(0,0,0,0.12))
2. **Colors**: All colors in HSL format via CSS variables
3. **Typography**: Roboto font family
4. **Border Radius**: 1rem (16px) for cards and inputs
5. **Spacing**: 4px grid system (Tailwind spacing scale)

### Custom CSS Classes
```css
.note-card-shadow {
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.12), 0 1px 2px rgba(0, 0, 0, 0.24);
}

.note-card-shadow-hover {
  box-shadow: 0 3px 6px rgba(0, 0, 0, 0.16), 0 3px 6px rgba(0, 0, 0, 0.23);
}

.fab-shadow {
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
}

.phone-link {
  @apply text-primary underline decoration-primary/50 cursor-pointer hover:decoration-primary font-medium;
}

.pt-safe {
  padding-top: calc(env(safe-area-inset-top) + 16px);
}

.pb-safe {
  padding-bottom: calc(env(safe-area-inset-bottom) + 24px);
}

.cv-auto {
  content-visibility: auto;
  contain: content;
}
```

### Animation Rules
- **Hover Scale**: Cards 1.02x, Buttons 1.1x
- **Active Scale**: 0.98x
- **Transition Duration**: 200ms
- **Fade In**: Smooth fade for expandable panels

### Responsive Breakpoints
- **Mobile**: < 768px (1 column grid)
- **Tablet**: 768px - 1024px (2 columns)
- **Desktop**: > 1024px (3 columns)

### Touch Optimizations
```css
* {
  -webkit-tap-highlight-color: transparent;
  -webkit-touch-callout: none;
}

button, a {
  touch-action: manipulation;
}
```

---

## Code Patterns & Best Practices

### Component Structure
```typescript
// Standard component pattern
import { useState, useEffect } from 'react';
import { ComponentProps } from '@/types/...';
import { cn } from '@/lib/utils';

interface ComponentProps {
  // Props definition
}

export const Component = ({ prop1, prop2 }: ComponentProps) => {
  // State
  const [state, setState] = useState<Type>(initialValue);
  
  // Effects
  useEffect(() => {
    // Effect logic
    return () => {
      // Cleanup
    };
  }, [dependencies]);
  
  // Handlers
  const handleAction = () => {
    // Handler logic
  };
  
  // Render
  return (
    <div className={cn('base-classes', conditionalClasses)}>
      {/* JSX */}
    </div>
  );
};
```

### Error Handling
```typescript
// Always use try-catch for storage operations
try {
  const data = localStorage.getItem(KEY);
  return data ? JSON.parse(data) : [];
} catch (error) {
  console.error('Error message:', error);
  return []; // Graceful fallback
}
```

### Type Safety
```typescript
// Always define types for props
interface ComponentProps {
  required: string;
  optional?: number;
  callback: () => void;
}

// Use type assertions sparingly and document why
const value = (data as SomeType).property;
```

### Import Order
1. React imports
2. Third-party libraries
3. Internal components
4. Utilities
5. Types
6. Styles (if any)

### Naming Conventions
- **Components**: PascalCase (`NoteCard`)
- **Functions**: camelCase (`getNotes`)
- **Constants**: UPPER_SNAKE_CASE (`STORAGE_KEY`)
- **Types/Interfaces**: PascalCase (`Note`, `NoteColor`)
- **CSS Classes**: kebab-case (`note-card-shadow`)

---

## Platform-Specific Considerations

### Web Platform
- Use `localStorage` for storage
- File System Access API (Chrome) or download fallback
- Standard browser APIs for sharing/clipboard

### Android Platform (Capacitor)
- Use Capacitor Filesystem API
- Use Capacitor Share API for sharing
- Use Capacitor AppLauncher for tel: links
- Respect safe area insets
- Save to `Documents/VaiosNotes_Backup/` directory

### Platform Detection
```typescript
import { Capacitor } from '@capacitor/core';

if (Capacitor.isNativePlatform()) {
  // Native-specific code
} else {
  // Web-specific code
}
```

---

## Testing & Quality Assurance

### Required Checks
1. **TypeScript**: No type errors
2. **Linting**: Pass ESLint checks
3. **Functionality**: All features work as specified
4. **Responsive**: Works on mobile, tablet, desktop
5. **Accessibility**: Keyboard navigation, ARIA labels
6. **Performance**: No unnecessary re-renders
7. **Error Handling**: Graceful error handling

### Testing Scenarios
1. Create, read, update, delete notes
2. Search functionality (global and in-note)
3. Color theme changes
4. Light/dark mode toggle
5. Backup to PDF
6. Phone number detection and clicking
7. Share functionality
8. Empty states
9. Error states (storage failures)

---

## Common Tasks & Solutions

### Adding a New Feature
1. Define types in `src/types/`
2. Create utility functions in `src/utils/` if needed
3. Create component in `src/components/`
4. Integrate into existing pages
5. Update this document if it changes core behavior

### Modifying Note Storage
1. Update `Note` interface if needed
2. Update storage functions in `noteStorage.ts`
3. Handle migration if structure changes
4. Update all components that use notes

### Adding a New Color
1. Add to `NoteColor` type in `src/types/note.ts`
2. Add to `NOTE_COLORS` array
3. Add CSS variables in `src/index.css` (light and dark)
4. Update ColorPicker component (automatic if using NOTE_COLORS)

### Fixing a Bug
1. Identify the issue
2. Locate relevant files
3. Fix following existing patterns
4. Test on web and Android (if applicable)
5. Ensure no regressions

---

## Constraints & Limitations

### Storage Limits
- localStorage: ~5-10MB (browser-dependent)
- No cloud sync (client-side only)
- No backup restore functionality

### Feature Limitations
- No rich text formatting (plain text only)
- No images or attachments
- No note organization (folders/tags)
- No collaboration features
- No version history

### Platform Limitations
- iOS not specifically configured
- No offline/online sync
- No backup scheduling

---

## Future Enhancement Guidelines

When implementing new features, consider:

### User Experience
- Maintain Material 3 design principles
- Keep UI clean and intuitive
- Ensure mobile-first design
- Preserve existing functionality

### Technical
- Follow existing code patterns
- Maintain type safety
- Add error handling
- Update this document
- Consider performance impact

### Suggested Enhancements
1. Rich text editing (Markdown support)
2. Note organization (folders, tags)
3. Cloud sync
4. Image attachments
5. Note templates
6. Advanced search filters
7. Export to other formats (Markdown, TXT, HTML)
8. Import functionality
9. Note locking (password protection)
10. Collaboration features

---

## Quick Reference

### Key Files
- **Main Page**: `src/pages/Index.tsx`
- **Note Editor**: `src/components/NoteEditor.tsx`
- **Storage**: `src/utils/noteStorage.ts`
- **Backup**: `src/utils/androidBackup.ts`
- **PDF Export**: `src/utils/pdfExport.ts`
- **Types**: `src/types/note.ts`
- **Styles**: `src/index.css`

### Key Functions
- `getNotes()`: Load all notes
- `addNote(note)`: Add new note
- `updateNote(note)`: Update note
- `deleteNote(id)`: Delete note
- `backupNotesToDocuments(notes)`: Backup to PDF
- `detectPhoneNumbers(text)`: Detect phone numbers

### Key Components
- `NoteCard`: Display note preview
- `NoteEditor`: Edit note
- `ColorPicker`: Select note color
- `SearchBar`: Search input
- `ThemeToggle`: Toggle light/dark mode
- `FloatingActionButton`: Create new note

---

## Development Commands

```bash
# Development
npm run dev          # Start dev server (port 8080)

# Build
npm run build        # Production build
npm run build:dev    # Development build

# Quality
npm run lint         # Run ESLint

# Preview
npm run preview      # Preview production build
```

---

## Important Notes

1. **Never modify shadcn/ui components** in `src/components/ui/` directly
2. **Always use TypeScript types** - no `any` without justification
3. **Follow Material 3 design** - maintain consistency
4. **Mobile first** - design for mobile, enhance for desktop
5. **Error handling** - always handle errors gracefully
6. **Accessibility** - include ARIA labels and keyboard support
7. **Performance** - use debouncing, memoization where appropriate
8. **Documentation** - update this file when adding major features

---

## Example: Adding a New Feature

### Scenario: Add "Pin Note" Feature

#### Step 1: Update Types
```typescript
// src/types/note.ts
export interface Note {
  // ... existing fields
  pinned: boolean;  // Add new field
}
```

#### Step 2: Update Storage
```typescript
// src/utils/noteStorage.ts
// Functions automatically handle new field (no changes needed if using spread)
```

#### Step 3: Update Components
```typescript
// src/components/NoteCard.tsx
// Add pin icon if note.pinned === true

// src/pages/Index.tsx
// Sort notes: pinned first, then by updatedAt
const sortedNotes = [...notes].sort((a, b) => {
  if (a.pinned && !b.pinned) return -1;
  if (!a.pinned && b.pinned) return 1;
  return b.updatedAt - a.updatedAt;
});
```

#### Step 4: Update Editor
```typescript
// src/components/NoteEditor.tsx
// Add pin/unpin button in header
```

#### Step 5: Test
- Create note, pin it, verify it appears first
- Unpin note, verify it moves to correct position
- Test on web and Android

---

## End of Specification

This document contains all necessary information to understand, maintain, and extend VaiosNotes. When making changes:

1. **Read this document first**
2. **Follow existing patterns**
3. **Maintain type safety**
4. **Test thoroughly**
5. **Update this document if needed**

For questions or clarifications, refer to the existing codebase and this specification.

