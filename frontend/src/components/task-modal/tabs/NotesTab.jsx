import { useState, useCallback } from 'react';
import MarkdownEditor from '../../markdown/MarkdownEditor';
import { useAutoSave } from '../../../hooks/useAutoSave';

const NotesTab = ({ task, onSave }) => {
  const [notes, setNotes] = useState(task.notes || '');

  const saveNotes = useCallback(
    async (value) => {
      await onSave({ notes: value });
    },
    [onSave]
  );

  const { saveNow } = useAutoSave(notes, saveNotes);

  return (
    <MarkdownEditor
      value={notes}
      onChange={setNotes}
      onSave={saveNow}
    />
  );
};

export default NotesTab;
