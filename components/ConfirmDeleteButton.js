"use client";

export default function ConfirmDeleteButton({ formAction, message = "Are you sure you want to delete this?" }) {
  return (
    <button
      className="button ghost"
      formAction={formAction}
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
    >
      Delete
    </button>
  );
}
