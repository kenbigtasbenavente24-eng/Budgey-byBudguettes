// src/features/gallery/DeleteConfirm.jsx
// "Delete selected item?" box.
export default function DeleteConfirm({ onCancel, onConfirm }) {
  return (
    <div className="confirm" onClick={onCancel}>
      <div
        className="confirm__box"
        role="alertdialog"
        aria-label="Delete selected item?"
        onClick={(e) => e.stopPropagation()}
      >
        <p>Delete selected item?</p>
        <div className="confirm__actions">
          <button onClick={onCancel}>CANCEL</button>
          <button className="is-danger" onClick={onConfirm}>
            DELETE
          </button>
        </div>
      </div>
    </div>
  );
}
