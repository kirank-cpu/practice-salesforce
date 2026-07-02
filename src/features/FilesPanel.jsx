import { useRef } from 'react';
import Icon from '../icons.jsx';
import { formatBytes } from '../lib/format.js';
import { Button, EmptyState, IconButton } from '../components/ui.jsx';

// Files related list with upload. The <input type="file"> is hidden and driven
// by a visible button, so automation must locate the input directly (setInputFiles)
// rather than clicking a native file dialog.
export default function FilesPanel({ db, relType, relId, onUpload, onRemove }) {
  const inputRef = useRef(null);
  const files = db.files.filter((file) => file.relType === relType && file.relId === relId);
  return (
    <section className="panel files-panel" data-testid="files-panel">
      <div className="panel-heading">
        <h2>Files ({files.length})</h2>
        <Button icon="upload" variant="brand" testId="file-upload-button" onClick={() => inputRef.current?.click()}>
          Upload Files
        </Button>
      </div>
      <input
        ref={inputRef}
        type="file"
        multiple
        className="file-input-hidden"
        data-testid="file-upload-input"
        aria-label="Upload files"
        onChange={(event) => {
          onUpload(relType, relId, event.target.files);
          event.target.value = '';
        }}
      />
      {files.length ? (
        <ul className="files-list">
          {files.map((file) => (
            <li className="file-item" key={file.id} data-testid={`file-item-${file.id}`}>
              <Icon name="file" size={20} />
              <div className="file-meta">
                <strong>{file.name}</strong>
                <span>
                  {formatBytes(file.size)} - {file.uploadedAt}
                </span>
              </div>
              <IconButton label="Remove file" icon="delete" variant="danger" onClick={() => onRemove(file.id)} testId={`file-remove-${file.id}`} />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState title="No files uploaded" action={null} />
      )}
    </section>
  );
}
