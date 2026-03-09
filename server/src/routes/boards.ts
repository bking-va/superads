/**
 * GET    /api/boards        → list boards with embedded reports (sidebar, home)
 * GET    /api/boards/:id    → single board
 * POST   /api/boards        → create board
 * PUT    /api/boards/:id    → update board
 * DELETE /api/boards/:id    → delete board
 */

import { Router, type Request, type Response } from 'express';
import { getFirestore, FS_COLLECTIONS } from '../lib/gcp.js';
import type { Board, Report } from '../types.js';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

// ── GET /api/boards ───────────────────────────────────────────────────────────
router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const db = getFirestore();
    const workspaceId = req.auth.workspaceId;

    const [boardsSnap, reportsSnap] = await Promise.all([
      db.collection(FS_COLLECTIONS.boards)
        .where('workspaceId', '==', workspaceId)
        .orderBy('createdAt', 'asc')
        .get(),
      db.collection(FS_COLLECTIONS.reports)
        .where('workspaceId', '==', workspaceId)
        .orderBy('createdAt', 'asc')
        .get(),
    ]);

    // Group reports by boardId
    const reportsByBoard = new Map<string, Report[]>();
    reportsSnap.docs.forEach(d => {
      const r = d.data() as Report;
      if (r.boardId) {
        const arr = reportsByBoard.get(r.boardId) ?? [];
        arr.push(r);
        reportsByBoard.set(r.boardId, arr);
      }
    });

    const boards: Board[] = boardsSnap.docs.map(d => ({
      ...(d.data() as Omit<Board, 'reports'>),
      reports: reportsByBoard.get(d.id) ?? [],
    }));

    res.json(boards);
  } catch (err) {
    console.error('GET /boards error:', err);
    res.status(500).json({ error: 'Failed to fetch boards' });
  }
});

// ── GET /api/boards/:id ───────────────────────────────────────────────────────
router.get('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const db = getFirestore();
    const workspaceId = req.auth.workspaceId;

    const [boardDoc, reportsSnap] = await Promise.all([
      db.collection(FS_COLLECTIONS.boards).doc(req.params['id'] as string).get(),
      db.collection(FS_COLLECTIONS.reports)
        .where('workspaceId', '==', workspaceId)
        .where('boardId', '==', req.params['id'] as string)
        .orderBy('createdAt', 'asc')
        .get(),
    ]);

    if (!boardDoc.exists || boardDoc.data()?.workspaceId !== workspaceId) {
      res.status(404).json({ error: 'Board not found' });
      return;
    }

    const board: Board = {
      ...(boardDoc.data() as Omit<Board, 'reports'>),
      reports: reportsSnap.docs.map(d => d.data() as Report),
    };
    res.json(board);
  } catch (err) {
    console.error('GET /boards/:id error:', err);
    res.status(500).json({ error: 'Failed to fetch board' });
  }
});

// ── POST /api/boards ──────────────────────────────────────────────────────────
router.post('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const body = req.body as Partial<Board>;
    const now = new Date().toISOString();
    const id = `board-${uuidv4()}`;

    const board = {
      id,
      workspaceId:  req.auth.workspaceId,
      name:         body.name ?? 'New Board',
      description:  body.description ?? '',
      isPublished:  false,
      createdAt:    now,
    };

    const db = getFirestore();
    await db.collection(FS_COLLECTIONS.boards).doc(id).set(board);
    res.status(201).json({ ...board, reports: [] });
  } catch (err) {
    console.error('POST /boards error:', err);
    res.status(500).json({ error: 'Failed to create board' });
  }
});

// ── PUT /api/boards/:id ───────────────────────────────────────────────────────
router.put('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const db = getFirestore();
    const docRef = db.collection(FS_COLLECTIONS.boards).doc(req.params['id'] as string);
    const snap = await docRef.get();

    if (!snap.exists || snap.data()?.workspaceId !== req.auth.workspaceId) {
      res.status(404).json({ error: 'Board not found' });
      return;
    }
    await docRef.update(req.body);
    res.json({ ...snap.data(), ...req.body });
  } catch (err) {
    console.error('PUT /boards/:id error:', err);
    res.status(500).json({ error: 'Failed to update board' });
  }
});

// ── DELETE /api/boards/:id ────────────────────────────────────────────────────
router.delete('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const db = getFirestore();
    const docRef = db.collection(FS_COLLECTIONS.boards).doc(req.params['id'] as string);
    const snap = await docRef.get();

    if (!snap.exists || snap.data()?.workspaceId !== req.auth.workspaceId) {
      res.status(404).json({ error: 'Board not found' });
      return;
    }
    await docRef.delete();
    res.json({ success: true });
  } catch (err) {
    console.error('DELETE /boards/:id error:', err);
    res.status(500).json({ error: 'Failed to delete board' });
  }
});

export default router;
