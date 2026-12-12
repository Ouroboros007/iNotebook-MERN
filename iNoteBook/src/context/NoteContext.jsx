import { createContext, useContext, useState } from "react";

const NoteContext = createContext();

const HOST = import.meta.env.VITE_API_URL || "http://localhost:5000";

export function NoteProvider({ children }) {
  const [notes, setNotes] = useState([]);

  // Fetch all notes
  const getNotes = async () => {
    const res = await fetch(`${HOST}/api/notes/fetchallnotes`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "auth-token": localStorage.getItem("token"),
      },
    });
    if (!res.ok) return;
    const data = await res.json();
    setNotes(data);
  };

  // Add a note
  const addNote = async (title, description, tag) => {
    const res = await fetch(`${HOST}/api/notes/addnote`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "auth-token": localStorage.getItem("token"),
      },
      body: JSON.stringify({ title, description, tag: tag || "General" }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.errors?.[0]?.msg || "Failed to add note");
    setNotes((prev) => [data, ...prev]);
    return data;
  };

  // Update a note
  const editNote = async (id, title, description, tag) => {
    const res = await fetch(`${HOST}/api/notes/updatenote/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "auth-token": localStorage.getItem("token"),
      },
      body: JSON.stringify({ title, description, tag }),
    });
    if (!res.ok) throw new Error("Failed to update note");
    const { note } = await res.json();
    setNotes((prev) => prev.map((n) => (n._id === id ? note : n)));
  };

  // Delete a note
  const deleteNote = async (id) => {
    const res = await fetch(`${HOST}/api/notes/deletenote/${id}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        "auth-token": localStorage.getItem("token"),
      },
    });
    if (!res.ok) throw new Error("Failed to delete note");
    setNotes((prev) => prev.filter((n) => n._id !== id));
  };

  return (
    <NoteContext.Provider
      value={{ notes, getNotes, addNote, editNote, deleteNote }}
    >
      {children}
    </NoteContext.Provider>
  );
}

export const useNotes = () => useContext(NoteContext);