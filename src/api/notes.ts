import { createServerFn } from "@tanstack/react-start";
import { db, notes } from "../db";
import { eq } from "drizzle-orm";

export type Note = {
  id: number;
  title: string;
  content: string;
  createdAt: Date;
};

export const readNotesServer = createServerFn({ method: "GET" }).handler(
  async (): Promise<Note[]> => {
    const allNotes = await db.select().from(notes);
    return allNotes;
  }
);

export const readNoteByIdServer = createServerFn({ method: "GET" })
  .inputValidator((id: number) => id)
  .handler(async ({ data: id }): Promise<Note> => {
    const result = await db.select().from(notes).where(eq(notes.id, id));
    if (result.length === 0) throw new Error(`Note ${id} not found`);
    return result[0];
  });

export const createNoteServer = createServerFn({ method: "POST" })
  .inputValidator(
    (input: { title: string; content?: string }) => input
  )
  .handler(async ({ data }) => {
    const result = await db.insert(notes).values({
      title: data.title,
      content: data.content ?? "",
    });
    
    const insertId = Number(result[0].insertId);
    const newNote = await db.select().from(notes).where(eq(notes.id, insertId));
    return newNote[0];
  });

export const updateNoteServer = createServerFn({ method: "POST" })
  .inputValidator(
    (input: { id: number; patch: Partial<Omit<Note, "id" | "createdAt">> }) => input
  )
  .handler(async ({ data }) => {
    await db.update(notes)
      .set(data.patch)
      .where(eq(notes.id, data.id));
    
    const result = await db.select().from(notes).where(eq(notes.id, data.id));
    if (result.length === 0) throw new Error(`Note ${data.id} not found`);
    return result[0];
  });

export const deleteNoteServer = createServerFn({ method: "POST" })
  .inputValidator((id: number) => id)
  .handler(async ({ data: id }) => {
    const result = await db.delete(notes).where(eq(notes.id, id));
    if (result[0].affectedRows === 0) throw new Error(`Note ${id} not found`);
    return { ok: true };
  });
