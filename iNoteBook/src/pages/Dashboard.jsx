import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { toast } from "sonner";
import { useNotes } from "@/context/NoteContext";
import AddNote from "@/components/AddNote";
import NoteCard from "@/components/NoteCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function Dashboard() {
  const { notes, getNotes, editNote, deleteNote } = useNotes();
  const [search, setSearch] = useState("");
  const [selectedTag, setSelectedTag] = useState("All");

  // Edit modal state
  const [editingNote, setEditingNote] = useState(null);
  const [editForm, setEditForm] = useState({ title: "", description: "", tag: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getNotes();
  }, []);

  const tags = ["All", ...new Set(notes.map((n) => n.tag || "General"))];

  const filteredNotes = notes.filter((note) => {
    const matchesTag =
      selectedTag === "All" || (note.tag || "General") === selectedTag;
    const query = search.toLowerCase();
    const matchesSearch =
      note.title.toLowerCase().includes(query) ||
      note.description.toLowerCase().includes(query);
    return matchesTag && matchesSearch;
  });

  const openEditModal = (note) => {
    setEditingNote(note);
    setEditForm({
      title: note.title,
      description: note.description,
      tag: note.tag || "General",
    });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await editNote(
        editingNote._id,
        editForm.title,
        editForm.description,
        editForm.tag.trim() || "General"
      );
      setEditingNote(null);
      toast.success("Note updated");
    } catch {
      toast.error("Failed to update note");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteNote(id);
      toast.success("Note deleted");
    } catch {
      toast.error("Failed to delete note");
    }
  };

  return (
    <main className="mx-auto max-w-6xl space-y-8 px-4 py-8">
      <AddNote />

      {/* Search & Tag Filter Bar */}
      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-xl font-semibold tracking-tight">
            Your Notes ({filteredNotes.length})
          </h2>
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search notes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        {tags.length > 1 && (
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <Button
                key={tag}
                size="sm"
                variant={selectedTag === tag ? "default" : "outline"}
                onClick={() => setSelectedTag(tag)}
              >
                {tag}
              </Button>
            ))}
          </div>
        )}

        {/* Responsive Card Grid */}
        {filteredNotes.length === 0 ? (
          <div className="rounded-lg border border-dashed py-12 text-center text-muted-foreground">
            {notes.length === 0
              ? "No notes yet. Add your first note above!"
              : "No notes match your search or selected tag."}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredNotes.map((note) => (
              <NoteCard
                key={note._id}
                note={note}
                onEdit={openEditModal}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </section>

      {/* Edit Note Modal */}
      <Dialog
        open={Boolean(editingNote)}
        onOpenChange={(open) => !open && setEditingNote(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Note</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleUpdate} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="edit-title">Title</Label>
              <Input
                id="edit-title"
                minLength={3}
                value={editForm.title}
                onChange={(e) =>
                  setEditForm({ ...editForm, title: e.target.value })
                }
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-tag">Tag</Label>
              <Input
                id="edit-tag"
                value={editForm.tag}
                onChange={(e) =>
                  setEditForm({ ...editForm, tag: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-description">Description</Label>
              <Textarea
                id="edit-description"
                minLength={5}
                rows={4}
                value={editForm.description}
                onChange={(e) =>
                  setEditForm({ ...editForm, description: e.target.value })
                }
                required
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditingNote(null)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save Changes"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </main>
  );
}