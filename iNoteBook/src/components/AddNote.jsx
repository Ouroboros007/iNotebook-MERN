import { useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { useNotes } from "@/context/NoteContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AddNote() {
  const { addNote } = useNotes();
  const [note, setNote] = useState({ title: "", description: "", tag: "" });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setNote({ ...note, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await addNote(note.title, note.description, note.tag.trim() || "General");
      setNote({ title: "", description: "", tag: "" });
      toast.success("Note added");
    } catch (err) {
      toast.error(err.message || "Failed to add note");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Add a New Note</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                name="title"
                placeholder="Note title (min 3 characters)"
                minLength={3}
                value={note.title}
                onChange={handleChange}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="tag">Tag</Label>
              <Input
                id="tag"
                name="tag"
                placeholder="General, Work, Personal..."
                value={note.tag}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              name="description"
              placeholder="Write your note here (min 5 characters)..."
              minLength={5}
              rows={3}
              value={note.description}
              onChange={handleChange}
              required
            />
          </div>

          <Button type="submit" disabled={loading}>
            <Plus className="mr-2 h-4 w-4" />
            {loading ? "Saving..." : "Add Note"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}