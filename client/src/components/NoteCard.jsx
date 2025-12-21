import { Trash2, Edit } from 'lucide-react';

const NoteCard = ({ note, onDelete, onUpdate, isPremium }) => {
  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
        <h3 style={{ margin: 0, color: 'var(--text-primary)' }}>{note.title}</h3>
        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
          {new Date(note.createdAt).toLocaleDateString()}
        </span>
      </div>

      <p style={{ color: 'var(--text-secondary)', flex: 1, whiteSpace: 'pre-wrap' }}>
        {note.content}
      </p>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '1rem' }}>
        <button
          onClick={() => onUpdate(note)}
          style={{ background: 'transparent', padding: '0.4rem', color: 'var(--accent)' }}
          title="Edit Note"
        >
          <Edit size={18} />
        </button>

        <button
          onClick={() => onDelete(note.id)}
          style={{
            background: 'transparent',
            padding: '0.4rem',
            color: isPremium ? 'var(--danger)' : 'var(--text-secondary)',
            cursor: isPremium ? 'pointer' : 'not-allowed',
            opacity: isPremium ? 1 : 0.5
          }}
          title={isPremium ? "Delete Note" : "Upgrade to Premium to delete"}
          disabled={!isPremium}
        >
          <Trash2 size={18} />
        </button>
      </div>
    </div>
  );
};

export default NoteCard;
