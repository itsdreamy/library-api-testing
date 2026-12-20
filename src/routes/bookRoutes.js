const express = require('express');
const prisma = require('../lib/prisma');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

function parseId(rawId) {
  const id = Number(rawId);
  return Number.isInteger(id) && id > 0 ? id : null;
}

router.get('/', async (_req, res) => {
  try {
    const books = await prisma.book.findMany({
      orderBy: { id: 'asc' },
    });
    return res.status(200).json(books);
  } catch (err) {
    return res.status(500).json({ message: 'Internal server error' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(404).json({ message: 'Book not found' });
    }

    const book = await prisma.book.findUnique({ where: { id } });
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    return res.status(200).json(book);
  } catch (err) {
    return res.status(500).json({ message: 'Internal server error' });
  }
});

router.post('/', authMiddleware, async (req, res) => {
  try {
    const { title, author, year, stock } = req.body || {};

    if (
      typeof title !== 'string' ||
      !title.trim() ||
      typeof author !== 'string' ||
      !author.trim()
    ) {
      return res.status(400).json({ message: 'Title and author are required' });
    }

    const parsedYear = Number(year);
    const parsedStock = Number(stock);
    if (!Number.isInteger(parsedYear) || !Number.isInteger(parsedStock)) {
      return res.status(400).json({ message: 'Year and stock must be valid integers' });
    }

    const book = await prisma.book.create({
      data: {
        title: title.trim(),
        author: author.trim(),
        year: parsedYear,
        stock: parsedStock,
        userId: req.user.userId,
      },
    });

    return res.status(201).json(book);
  } catch (err) {
    return res.status(500).json({ message: 'Internal server error' });
  }
});

router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(404).json({ message: 'Book not found' });
    }

    const existingBook = await prisma.book.findUnique({ where: { id } });
    if (!existingBook) {
      return res.status(404).json({ message: 'Book not found' });
    }

    const { title, author, year, stock } = req.body || {};
    const updateData = {};

    if (title !== undefined) {
      if (typeof title !== 'string' || !title.trim()) {
        return res.status(400).json({ message: 'Title cannot be empty' });
      }
      updateData.title = title.trim();
    }

    if (author !== undefined) {
      if (typeof author !== 'string' || !author.trim()) {
        return res.status(400).json({ message: 'Author cannot be empty' });
      }
      updateData.author = author.trim();
    }

    if (year !== undefined) {
      const parsedYear = Number(year);
      if (!Number.isInteger(parsedYear)) {
        return res.status(400).json({ message: 'Year must be a valid integer' });
      }
      updateData.year = parsedYear;
    }

    if (stock !== undefined) {
      const parsedStock = Number(stock);
      if (!Number.isInteger(parsedStock)) {
        return res.status(400).json({ message: 'Stock must be a valid integer' });
      }
      updateData.stock = parsedStock;
    }

    const updatedBook = await prisma.book.update({
      where: { id },
      data: updateData,
    });

    return res.status(200).json(updatedBook);
  } catch (err) {
    return res.status(500).json({ message: 'Internal server error' });
  }
});

router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(404).json({ message: 'Book not found' });
    }

    const existingBook = await prisma.book.findUnique({ where: { id } });
    if (!existingBook) {
      return res.status(404).json({ message: 'Book not found' });
    }

    await prisma.book.delete({ where: { id } });
    return res.status(200).json({ message: 'Book deleted successfully' });
  } catch (err) {
    return res.status(500).json({ message: 'Internal server error' });
  }
});

module.exports = router;
